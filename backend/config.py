import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    # Servis hesabı JSON'unun tamamı (Render/Railway gibi platformlarda pratik)
    FIREBASE_SERVICE_ACCOUNT_JSON = os.environ.get("FIREBASE_SERVICE_ACCOUNT_JSON", "")
    # Ya da servis hesabı JSON dosyasının yerel yolu (yerel geliştirme için pratik)
    FIREBASE_SERVICE_ACCOUNT_KEY_PATH = os.environ.get("FIREBASE_SERVICE_ACCOUNT_KEY_PATH", "")
    # Genelde servis hesabı JSON'undan otomatik okunur; sorun yaşarsanız elle set edin
    FIREBASE_PROJECT_ID = os.environ.get("FIREBASE_PROJECT_ID", "")

    DEBUG = os.environ.get("FLASK_DEBUG", "0") == "1"
    # GitHub Pages vb. üzerinden gelen isteklere izin vermek için CORS origin listesi.
    # "*" demo/CV amaçlı kolaylık için varsayılandır; prod'da kendi domaininizi yazın.
    CORS_ORIGINS = os.environ.get("CORS_ORIGINS", "*")
