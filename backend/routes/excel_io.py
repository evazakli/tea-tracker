"""
Excel içe/dışa aktarım uç noktaları (Firestore).

Export: /api/excel/export/<table>          -> koleksiyonu .xlsx olarak indirir
Import: /api/excel/import/<table>  (POST, multipart/form-data, "file")
        -> yüklenen .xlsx dosyasındaki satırları Firestore koleksiyonuna ekler.
        Satırda "id" sütunu doluysa o doküman kimliğiyle upsert yapılır
        (var olan kayıt güncellenir); boşsa Firestore otomatik kimlik üretir.
"""
import io
from datetime import datetime

import pandas as pd
from flask import Blueprint, jsonify, request, send_file

from ..firebase_client import get_db

bp = Blueprint("excel_io", __name__, url_prefix="/api/excel")

# Dışa/içe aktarıma izin verilen koleksiyonlar (güvenlik için beyaz liste)
ALLOWED_TABLES = {
    "gardens",
    "personnel",
    "companies",
    "harvest_seasons",
    "garden_seasons",
    "tasks",
    "transport",
    "sales",
    "expenses",
    "incomes",
    "pruning_activities",
}


@bp.get("/export/<table>")
def export_table(table):
    if table not in ALLOWED_TABLES:
        return jsonify({"error": f"'{table}' aktarılabilir tablolar listesinde değil"}), 400

    docs = get_db().collection(table).stream()
    rows = []
    for d in docs:
        row = d.to_dict() or {}
        row["id"] = d.id
        rows.append(row)
    df = pd.DataFrame(rows)

    buffer = io.BytesIO()
    with pd.ExcelWriter(buffer, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name=table[:31])
    buffer.seek(0)

    filename = f"{table}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx"
    return send_file(
        buffer,
        as_attachment=True,
        download_name=filename,
        mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    )


@bp.post("/import/<table>")
def import_table(table):
    if table not in ALLOWED_TABLES:
        return jsonify({"error": f"'{table}' aktarılabilir tablolar listesinde değil"}), 400

    if "file" not in request.files:
        return jsonify({"error": "Dosya bulunamadı. 'file' alanıyla bir .xlsx yükleyin."}), 400

    file = request.files["file"]
    try:
        df = pd.read_excel(file)
    except Exception as exc:  # noqa: BLE001
        return jsonify({"error": f"Excel dosyası okunamadı: {exc}"}), 400

    # Boş hücreleri None'a çevir
    df = df.where(pd.notnull(df), None)

    records = df.to_dict(orient="records")
    if not records:
        return jsonify({"inserted": 0, "message": "Dosyada aktarılacak satır bulunamadı."})

    collection = get_db().collection(table)
    inserted = 0
    for record in records:
        record_id = record.pop("id", None)
        if record_id:
            # "id" doluysa aynı doküman kimliğiyle upsert (var olanı güncelle, yoksa oluştur)
            collection.document(str(record_id)).set(record, merge=True)
        else:
            collection.add(record)
        inserted += 1

    return jsonify({"inserted": inserted}), 201
