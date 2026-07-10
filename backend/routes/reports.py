"""
Raporlama ve analiz uç noktaları. Firestore koleksiyonları çekilip
pandas ile işlenir: kâr-zarar, bahçe verimi, personel verimliliği.

Not: Firestore şemasız olduğu için PostgreSQL'deki gibi "generated column"
(ör. sales.total_revenue) yoktur; bu tür türetilmiş alanlar burada,
okuma anında pandas ile hesaplanır.
"""
import pandas as pd
from flask import Blueprint, jsonify, request

from ..firebase_client import get_db

bp = Blueprint("reports", __name__, url_prefix="/api/reports")


def _to_df(table: str) -> pd.DataFrame:
    docs = get_db().collection(table).stream()
    rows = []
    for d in docs:
        row = d.to_dict() or {}
        row["id"] = d.id
        rows.append(row)
    return pd.DataFrame(rows)


def _with_total_revenue(sales_df: pd.DataFrame) -> pd.DataFrame:
    if sales_df.empty:
        return sales_df
    df = sales_df.copy()
    df["quantity_kg"] = pd.to_numeric(df.get("quantity_kg"), errors="coerce").fillna(0)
    df["price_per_kg"] = pd.to_numeric(df.get("price_per_kg"), errors="coerce").fillna(0)
    df["total_revenue"] = df["quantity_kg"] * df["price_per_kg"]
    return df


@bp.get("/profit-loss")
def profit_loss():
    """Belirli bir yıl için toplam gelir/gider ve net kâr özeti.
    Query param: year (opsiyonel, verilmezse tüm zamanlar)."""
    year = request.args.get("year")

    sales_df = _with_total_revenue(_to_df("sales"))
    expenses_df = _to_df("expenses")
    incomes_df = _to_df("incomes")

    def filter_year(df, date_col):
        if df.empty or not year:
            return df
        df = df.copy()
        df[date_col] = pd.to_datetime(df[date_col], errors="coerce")
        return df[df[date_col].dt.year == int(year)]

    sales_df = filter_year(sales_df, "sale_date")
    expenses_df = filter_year(expenses_df, "date")
    incomes_df = filter_year(incomes_df, "date")

    total_sales_revenue = float(sales_df["total_revenue"].sum()) if not sales_df.empty else 0.0
    total_other_income = float(incomes_df["amount"].sum()) if not incomes_df.empty else 0.0
    total_expenses = float(expenses_df["amount"].sum()) if not expenses_df.empty else 0.0

    expense_by_category = (
        expenses_df.groupby("category")["amount"].sum().round(2).to_dict()
        if not expenses_df.empty
        else {}
    )

    total_income = total_sales_revenue + total_other_income
    net_profit = total_income - total_expenses

    return jsonify(
        {
            "year": year,
            "total_sales_revenue": round(total_sales_revenue, 2),
            "total_other_income": round(total_other_income, 2),
            "total_income": round(total_income, 2),
            "total_expenses": round(total_expenses, 2),
            "expense_by_category": expense_by_category,
            "net_profit": round(net_profit, 2),
        }
    )


@bp.get("/garden-yield")
def garden_yield():
    """Bahçe bazında tahmini vs gerçekleşen verim karşılaştırması."""
    gs_df = _to_df("garden_seasons")
    gardens_df = _to_df("gardens")

    if gs_df.empty or gardens_df.empty:
        return jsonify([])

    merged = gs_df.merge(
        gardens_df[["id", "name", "area"]], left_on="garden_id", right_on="id", suffixes=("", "_garden")
    )
    for col in ("estimated_yield_kg", "actual_yield_kg"):
        if col not in merged.columns:
            merged[col] = 0
        merged[col] = pd.to_numeric(merged[col], errors="coerce").fillna(0)

    grouped = (
        merged.groupby(["garden_id", "name"])
        .agg(
            estimated_yield_kg=("estimated_yield_kg", "sum"),
            actual_yield_kg=("actual_yield_kg", "sum"),
        )
        .reset_index()
    )
    grouped["variance_kg"] = grouped["actual_yield_kg"] - grouped["estimated_yield_kg"]
    grouped["variance_pct"] = (
        (grouped["variance_kg"] / grouped["estimated_yield_kg"].replace(0, pd.NA)) * 100
    ).round(1)

    return jsonify(grouped.fillna(0).to_dict(orient="records"))


@bp.get("/personnel-productivity")
def personnel_productivity():
    """Personel bazında toplanan çay miktarı, çalışma günü/saati ve tahmini kazanç."""
    tasks_df = _to_df("tasks")
    personnel_df = _to_df("personnel")

    if tasks_df.empty or personnel_df.empty:
        return jsonify([])

    merged = tasks_df.merge(
        personnel_df[["id", "name", "payment_type", "unit_price"]],
        left_on="personnel_id",
        right_on="id",
        suffixes=("", "_p"),
    )
    if "quantity_harvested_kg" not in merged.columns:
        merged["quantity_harvested_kg"] = 0
    merged["quantity_harvested_kg"] = pd.to_numeric(merged["quantity_harvested_kg"], errors="coerce").fillna(0)

    def estimate_earning(row):
        if row["payment_type"] == "ton":
            kg = row.get("quantity_harvested_kg") or 0
            return (kg / 1000.0) * row["unit_price"]
        else:
            # günlük ücret: tamamlanan görev başına 1 gün sayılır
            return row["unit_price"] if row.get("status") == "completed" else 0

    merged["estimated_earning"] = merged.apply(estimate_earning, axis=1)

    grouped = (
        merged.groupby(["personnel_id", "name"])
        .agg(
            total_kg_harvested=("quantity_harvested_kg", "sum"),
            total_tasks=("id", "count"),
            completed_tasks=("status", lambda s: (s == "completed").sum()),
            estimated_earning=("estimated_earning", "sum"),
        )
        .reset_index()
    )

    return jsonify(grouped.fillna(0).to_dict(orient="records"))


@bp.get("/dashboard-summary")
def dashboard_summary():
    """Ana sayfa özet kartları için hızlı toplam sayılar."""
    gardens_df = _to_df("gardens")
    personnel_df = _to_df("personnel")
    tasks_df = _to_df("tasks")
    sales_df = _with_total_revenue(_to_df("sales"))
    expenses_df = _to_df("expenses")

    return jsonify(
        {
            "total_gardens": len(gardens_df),
            "total_area": float(gardens_df["area"].sum()) if not gardens_df.empty else 0,
            "active_personnel": int(personnel_df["is_active"].sum()) if not personnel_df.empty and "is_active" in personnel_df else 0,
            "open_tasks": int((tasks_df["status"] != "completed").sum()) if not tasks_df.empty else 0,
            "total_revenue": float(sales_df["total_revenue"].sum()) if not sales_df.empty else 0,
            "total_expenses": float(expenses_df["amount"].sum()) if not expenses_df.empty else 0,
        }
    )
