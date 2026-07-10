"""
Firestore'a örnek (demo) veri yüklemek için kullanılır.

Kullanım:
    python seed_data.py

Önce .env dosyasında FIREBASE_SERVICE_ACCOUNT_JSON ya da
FIREBASE_SERVICE_ACCOUNT_KEY_PATH tanımlı olmalı (bkz. README.md).
Firestore şemasız olduğu için önceden tablo/koleksiyon oluşturmaya
gerek yoktur; ilk doküman eklendiğinde koleksiyon otomatik oluşur.
"""
import os
import sys
from datetime import date

sys.path.insert(0, os.path.dirname(__file__))

from backend.firebase_client import get_db  # noqa: E402


def add(db, table, data):
    _, ref = db.collection(table).add(data)
    doc = ref.get()
    result = doc.to_dict()
    result["id"] = doc.id
    return result


def seed():
    db = get_db()

    print("Bahçeler ekleniyor...")
    gardens = [
        add(db, "gardens", g)
        for g in [
            {"name": "Derepazarı Bahçesi", "area": 5, "avg_yield_per_donum": 900, "pruning_ratio": 0.1, "shoot_count": 3, "location": "Derepazarı, Rize"},
            {"name": "Ardeşen Yamaç Bahçesi", "area": 3.5, "avg_yield_per_donum": 850, "pruning_ratio": 0.1, "shoot_count": 4, "location": "Ardeşen, Rize"},
            {"name": "Çayeli Sahil Bahçesi", "area": 4, "avg_yield_per_donum": 1000, "pruning_ratio": 0.1, "shoot_count": 3, "location": "Çayeli, Rize"},
        ]
    ]
    print(f"  {len(gardens)} bahçe eklendi.")

    print("Personel ekleniyor...")
    personnel = [
        add(db, "personnel", p)
        for p in [
            {"name": "Ahmet Yılmaz", "phone": "0532xxxxxxx", "payment_type": "ton", "unit_price": 13000, "equipment_type": "electric", "is_active": True},
            {"name": "Fatma Demir", "phone": "0533xxxxxxx", "payment_type": "day", "unit_price": 5500, "equipment_type": "traditional", "is_active": True},
            {"name": "Mehmet Kaya", "phone": "0534xxxxxxx", "payment_type": "ton", "unit_price": 13000, "equipment_type": "traditional", "is_active": True},
            {"name": "Nakliyeci Hasan", "phone": "0535xxxxxxx", "payment_type": "day", "unit_price": 4000, "equipment_type": "traditional", "is_active": True},
        ]
    ]
    print(f"  {len(personnel)} personel eklendi.")

    print("Alım evleri ekleniyor...")
    companies = [
        add(db, "companies", c)
        for c in [
            {"name": "Çaykur Derepazarı Fabrikası", "type": "Caykur", "address": "Derepazarı, Rize"},
            {"name": "Tarım Kredi Kooperatifi Ardeşen", "type": "TarimKredi", "address": "Ardeşen, Rize"},
        ]
    ]
    print(f"  {len(companies)} alım evi eklendi.")

    print("Hasat dönemi ekleniyor...")
    season = add(db, "harvest_seasons", {
        "year": 2026, "season_number": 1,
        "start_date": str(date(2026, 5, 1)), "end_date": str(date(2026, 5, 20)),
    })
    print("  1 dönem eklendi.")

    print("Bahçe-dönem ilişkisi ekleniyor...")
    garden_seasons = [
        add(db, "garden_seasons", {
            "garden_id": g["id"],
            "season_id": season["id"],
            "estimated_yield_kg": g["area"] * g["avg_yield_per_donum"],
            "actual_yield_kg": None,
            "is_completed": False,
        })
        for g in gardens
    ]
    print(f"  {len(garden_seasons)} ilişki eklendi.")

    print("Örnek görev ekleniyor...")
    add(db, "tasks", {
        "garden_season_id": garden_seasons[0]["id"],
        "personnel_id": personnel[0]["id"],
        "task_date": str(date(2026, 5, 3)),
        "quantity_harvested_kg": 450,
        "equipment_used": "electric",
        "status": "completed",
    })

    print("Örnek satış ekleniyor...")
    add(db, "sales", {
        "garden_season_id": garden_seasons[0]["id"],
        "company_id": companies[0]["id"],
        "sale_date": str(date(2026, 5, 4)),
        "quantity_kg": 450,
        "price_per_kg": 27.5,
    })

    print("Örnek gider ekleniyor...")
    add(db, "expenses", {"category": "fertilizer", "amount": 3500, "date": str(date(2026, 4, 15)), "description": "Baharlık gübre"})
    add(db, "expenses", {"category": "harvest_labor", "amount": 5850, "date": str(date(2026, 5, 3)), "description": "1. sürgün toplama ücreti"})

    print("Demo veri yükleme tamamlandı.")


if __name__ == "__main__":
    seed()
