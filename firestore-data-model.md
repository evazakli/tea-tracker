# Firestore Veri Modeli

Firestore şemasız (NoSQL) bir veritabanıdır: PostgreSQL'deki gibi önceden
`CREATE TABLE` çalıştırmanıza gerek yoktur. Bir koleksiyona ilk doküman
eklendiğinde koleksiyon otomatik olarak oluşur (`seed_data.py` bunu yapar).

Aşağıdaki liste, uygulamanın kullandığı koleksiyonları ve her dokümanda
beklenen alanları gösterir - referans amaçlıdır, Firestore'a hiçbir şey
"yapıştırmanıza" gerek yoktur.

İlişkiler (ör. `garden_id`) Postgres'teki gibi foreign key kısıtlaması
olarak *değil*, ilgili koleksiyondaki doküman kimliğini (document id)
tutan düz bir metin alanı olarak modellenir. Bütünlük kontrolü backend
kodunda (crud.py, reports.py) yapılır.

## Koleksiyonlar

**gardens** (Bahçeler)
`name, area, avg_yield_per_donum, pruning_ratio (varsayılan 0.1), shoot_count (varsayılan 3), location, notes`

**personnel** (Personel)
`name, phone, payment_type ('ton' | 'day'), unit_price, equipment_type ('electric' | 'traditional'), is_active`

**companies** (Alım Evleri)
`name, type ('Caykur' | 'TarimKredi' | 'Ozel'), address`

**harvest_seasons** (Hasat Dönemleri)
`year, season_number (1-4), start_date, end_date, notes`

**garden_seasons** (Bahçe-Dönem ilişkisi)
`garden_id (-> gardens), season_id (-> harvest_seasons), estimated_yield_kg, actual_yield_kg, is_completed`

**tasks** (Görevler)
`garden_season_id (-> garden_seasons), personnel_id (-> personnel), task_date, quantity_harvested_kg, work_duration_hours, equipment_used, status ('pending' | 'in_progress' | 'completed')`

**transport** (Nakliye)
`task_id (-> tasks, opsiyonel), from_garden_id (-> gardens), to_company_id (-> companies), distance_km, cost_per_km, total_cost, transport_date`

**sales** (Satışlar)
`garden_season_id (-> garden_seasons), company_id (-> companies), sale_date, quantity_kg, price_per_kg`
> `total_revenue` Postgres'teki gibi saklanmaz; rapor uç noktaları
> (`/api/reports/*`) bunu okuma anında `quantity_kg * price_per_kg`
> olarak hesaplar.

**expenses** (Giderler)
`category ('fertilizer' | 'pruning_labor' | 'transport' | 'harvest_labor' | 'other'), amount, date, description, related_task_id (-> tasks, opsiyonel)`

**incomes** (Gelirler)
`source ('pruning_sale' | 'other'), amount, date, description`

**pruning_activities** (Budama Faaliyetleri)
`garden_id (-> gardens), year, pruned_area, labor_cost, pruning_date, personnel_id (-> personnel), notes`

## Notlar

- Her dokümanın kimliği (`doc.id`) API yanıtlarında `id` alanı olarak
  döndürülür; frontend bunu SQL'deki `id` sütunuymuş gibi kullanır,
  bu yüzden arayüz tarafında hiçbir değişiklik gerekmedi.
- Excel içe aktarımda satırda `id` sütunu doluysa o doküman kimliğiyle
  upsert (var olanı güncelle/yoksa oluştur) yapılır; boşsa Firestore
  otomatik bir kimlik üretir.
- Sorgular tek alan eşitliği (`where(field, "==", value)`) ile
  sınırlıdır; karmaşık analiz/gruplama işlemleri (kâr-zarar, verim,
  verimlilik) backend'de pandas ile yapılır - bu yüzden Firestore
  tarafında composite index tanımlamanıza gerek yoktur.
