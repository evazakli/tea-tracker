# 🍃 Çay Bahçesi Proje Takip Uygulaması

Rize'deki çay tarımı faaliyetlerini (bahçe yönetimi, personel atamaları, hasat
takibi, nakliye, satış, gider/gelir analizi ve budama) uçtan uca yöneten bir
web uygulaması. CV/portfolyo projesi olarak, gerçek bir tarım işletmesinin
iş akışını modeller.

**Stack:** Flask (Python) + Firebase Firestore (NoSQL) + vanilla HTML/CSS/JS (Chart.js ile).

---

## 1. Proje Yapısı

```
tea-tracker/
├── firestore-data-model.md   # Koleksiyon/alan referansı (SQL şeması yerine)
├── firestore.rules            # Firestore güvenlik kuralları (bkz. not aşağıda)
├── seed_data.py                # Örnek demo veri yükleme scripti
├── requirements.txt
├── Procfile                    # Render/Railway/Heroku için başlatma komutu
├── .env.example                  # Ortam değişkeni şablonu
├── backend/
│   ├── app.py                   # Flask uygulama giriş noktası
│   ├── config.py
│   ├── firebase_client.py        # Firebase Admin SDK / Firestore istemcisi
│   └── routes/
│       ├── crud.py               # Genel CRUD blueprint üreticisi (Firestore)
│       ├── reports.py            # Kâr-zarar, verim, verimlilik analiz uç noktaları
│       └── excel_io.py            # Excel içe/dışa aktarım
└── frontend/
    ├── index.html
    ├── css/style.css
    └── js/
        ├── api.js                 # Backend'e istek atan fetch sarmalayıcı
        └── app.js                  # Tüm sayfa/mantık (kaynak tanımları, tablo/form üretimi)
```

> Not: Frontend, doğrudan Firebase/Firestore ile değil yalnızca Flask API'si
> ile konuştuğu için veritabanı değişikliğinden **hiç etkilenmedi** -
> `frontend/` klasöründe hiçbir değişiklik gerekmedi.

---

## 2. Firebase Kurulumu

1. [console.firebase.google.com](https://console.firebase.google.com) üzerinden
   yeni bir proje oluşturun (ücretsiz Spark planı yeterlidir).
2. Sol menüden **Build → Firestore Database → Create database**'i seçin,
   **Native mode** ve size yakın bir bölge (region) seçip oluşturun.
   Firestore şemasız olduğu için tablo/koleksiyon oluşturmanıza gerek yoktur;
   ilk kayıt eklendiğinde otomatik oluşur (bkz. `firestore-data-model.md`).
3. **Project Settings (⚙️) → Service Accounts** sekmesine gidip
   **Generate new private key** ile bir JSON dosyası indirin. Bu dosya
   backend'in Firestore'a Admin SDK üzerinden erişmesini sağlar - **asla
   frontend'e ya da genel bir depoya (public repo) koymayın.**
4. (Opsiyonel ama önerilir) `firestore.rules` dosyasını Firebase Console'daki
   **Firestore Database → Rules** sekmesine yapıştırıp yayınlayın. Bu,
   uygulama yalnızca backend üzerinden (Admin SDK) erişilse de, ileride
   biri yanlışlıkla istemciden doğrudan bağlanmaya çalışırsa erişimi
   reddeder.

**Ücretsiz (Spark) plan sınırları:** 1 GiB depolama, günlük 50.000 okuma,
20.000 yazma, 20.000 silme. Bu proje ölçeğinde (CV/demo) bu sınırlara
ulaşmanız beklenmez.

---

## 3. Backend'i Yerelde Çalıştırma

```bash
cd tea-tracker
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
```

`.env` dosyasını açın ve **ikisinden birini** doldurun:

- `FIREBASE_SERVICE_ACCOUNT_KEY_PATH` — indirdiğiniz JSON dosyasının yolu
  (ör. `./firebase-service-account.json`, dosyayı proje köküne koyup
  `.gitignore`'da zaten hariç tutulduğunu unutmayın), **veya**
- `FIREBASE_SERVICE_ACCOUNT_JSON` — aynı dosyanın tüm içeriğini tek satır
  JSON olarak yapıştırın (dosya yüklemeyi desteklemeyen Render/Railway gibi
  platformlarda bunu kullanacaksınız).

```bash
# (opsiyonel) örnek demo veri yükle
python seed_data.py

# sunucuyu başlat
python -m backend.app
```

API varsayılan olarak `http://localhost:5000` üzerinde çalışır.
`http://localhost:5000/api/health` adresine gidip `{"status": "ok"}`
yanıtını görerek bağlantıyı doğrulayabilirsiniz.

---

## 4. Frontend'i Çalıştırma

`frontend/js/api.js` dosyasının en üstünde `API_BASE` değişkeni vardır:

```js
const API_BASE = window.location.hostname === "localhost" ...
  ? "http://localhost:5000"
  : "https://REPLACE-WITH-YOUR-BACKEND-URL";
```

Yerelde test için `frontend/index.html` dosyasını doğrudan tarayıcıda açmanız
yeterli (ya da `python -m http.server` ile `frontend/` klasöründen sunun).
Yayına aldığınızda, `https://REPLACE-WITH-YOUR-BACKEND-URL` kısmını gerçek
backend adresinizle değiştirmeyi unutmayın.

---

## 5. Backend'i Yayına Alma (Render / Railway / PythonAnywhere)

**Render.com (önerilen, ücretsiz plan):**
1. Kodu GitHub'a yükleyin (servis hesabı JSON dosyasını **asla** commit etmeyin;
   `.gitignore` bunu zaten engeller).
2. Render'da **New → Web Service** seçip reponuzu bağlayın.
3. Build command: `pip install -r requirements.txt`
4. Start command: `gunicorn backend.app:app`
5. Environment sekmesinden `FIREBASE_SERVICE_ACCOUNT_JSON` (indirdiğiniz JSON
   dosyasının tüm içeriğini tek satır olarak yapıştırın) ve `CORS_ORIGINS`
   (frontend adresiniz) değişkenlerini ekleyin.

**Railway / Heroku:** Aynı adımlar geçerlidir; `Procfile` zaten hazır.

**PythonAnywhere:** WSGI dosyanızda `from backend.app import app as application`
satırını kullanıp `FIREBASE_SERVICE_ACCOUNT_JSON` değişkenini "Web" sekmesinden
ya da dosya yükleyip `FIREBASE_SERVICE_ACCOUNT_KEY_PATH` ile tanımlayın.

---

## 6. Frontend'i Yayına Alma (GitHub Pages)

1. `frontend/` klasörünün içeriğini reponuzun `docs/` klasörüne kopyalayın
   (ya da GitHub Pages ayarlarından `frontend/` klasörünü kaynak olarak seçin).
2. Repo **Settings → Pages** üzerinden yayını etkinleştirin.
3. `js/api.js` içindeki `API_BASE` adresini backend'inizin gerçek URL'siyle
   güncelleyip tekrar push edin.
4. Backend'de `CORS_ORIGINS` değişkenine GitHub Pages adresinizi
   (`https://kullaniciadi.github.io`) ekleyin.

---

## 7. Uygulamanın Kapsadığı İş Akışı

- **Bahçeler**: ad, alan (dönüm), ortalama verim, budama oranı, sürgün sayısı.
- **Personel**: toplayıcı/budama/nakliye personeli; tonaj bazlı ya da günlük ücretlendirme.
- **Hasat Dönemleri**: yıl + sürgün no (1-4) bazlı dönem tanımları.
- **Bahçe-Dönem İlişkisi**: her dönemde hangi bahçenin hasat edileceği, tahmini/gerçekleşen verim.
- **Görev Atamaları**: personel-bahçe-dönem eşleşmesi, toplanan miktar, durum takibi.
- **Nakliye**: bahçeden alım evine taşıma, mesafeye bağlı ücretlendirme.
- **Alım Evleri & Satışlar**: Çaykur/Tarım Kredi/özel alım noktaları ve satış kayıtları.
- **Giderler & Gelirler**: kategori bazlı gider takibi, budama artığı gibi ek gelirler.
- **Budama**: yıllık budama faaliyetleri ve maliyetleri.
- **Raporlar**: kâr-zarar özeti, bahçe bazlı verim karşılaştırması, personel verimliliği.
- **Excel İçe/Dışa Aktarım**: her koleksiyon için `.xlsx` indirme ve yükleme.

---

## 8. Supabase'den Firebase'e Ne Değişti?

| Konu | Önceki (Supabase/PostgreSQL) | Şimdi (Firebase/Firestore) |
|---|---|---|
| Veri modeli | İlişkisel tablolar + foreign key | Şemasız koleksiyonlar + doküman id referansları |
| Kurulum | `schema.sql` çalıştırılır | Koleksiyonlar ilk yazmada otomatik oluşur (`firestore-data-model.md` referans) |
| Backend erişimi | `supabase-py` | `firebase-admin` (Firestore Admin SDK) |
| Kimlik bilgisi | `SUPABASE_URL` + `SUPABASE_SERVICE_KEY` | Servis hesabı JSON'u (`FIREBASE_SERVICE_ACCOUNT_JSON` / `..._KEY_PATH`) |
| `sales.total_revenue` | SQL generated column | Rapor uç noktalarında pandas ile anlık hesaplanır |
| Filtreleme | `.eq()` (SQL WHERE) | `.where(field, "==", value)` (tek alan eşitliği) |
| Frontend | — | **Değişmedi** (yalnızca Flask API ile konuşuyor) |

---

## 9. Notlar

- Bu, bir CV/portfolyo projesi olarak **basit tutulmuştur**: kullanıcı
  kimlik doğrulama (login) eklenmemiştir. Firestore güvenlik kuralları
  (`firestore.rules`) tüm doğrudan istemci erişimini reddedecek şekilde
  ayarlanmıştır; veritabanına yalnızca backend (Admin SDK, kuralları
  atlar) erişir.
- `backend/routes/crud.py` içindeki genel CRUD üretici, 11 koleksiyonun
  tekrar eden GET/POST/PUT/DELETE mantığını tek bir yerde topladığı için
  kodun bakımını kolaylaştırır; yeni bir koleksiyon eklemek
  `routes/__init__.py`'a tek satır eklemek kadar basittir.
- Zaman kısıtı nedeniyle tüm uç durumlar (ör. çok gelişmiş yetkilendirme,
  gerçek zamanlı bildirimler - Firestore'un `onSnapshot` özelliğiyle
  ileride kolayca eklenebilir) kapsanmamıştır; ancak temel iş akışının
  tamamı (bahçe → görev → hasat → nakliye → satış → rapor) uçtan uca
  çalışır durumdadır.
