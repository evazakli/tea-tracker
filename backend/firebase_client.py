"""
Firestore istemcisi tek bir yerden oluşturulur ve tüm route modülleri
buradan import eder.

Kimlik doğrulama iki şekilde desteklenir (ilk bulunan kullanılır):
  1. FIREBASE_SERVICE_ACCOUNT_JSON  - servis hesabı JSON'unun tamamı tek
     satırlık string olarak (Render/Railway gibi dosya yüklemeyi
     desteklemeyen platformlarda pratiktir).
  2. FIREBASE_SERVICE_ACCOUNT_KEY_PATH - servis hesabı JSON dosyasının
     yerel diskteki yolu (yerel geliştirme için pratiktir).
"""
import json

import firebase_admin
from firebase_admin import credentials, firestore

from .config import Config

_app = None
_db = None


def get_db():
    global _app, _db
    if _db is not None:
        return _db

    if _app is None:
        if firebase_admin._apps:
            # Zaten başka bir yerde başlatılmışsa (ör. testler) tekrar başlatma
            _app = firebase_admin.get_app()
        else:
            cred = _build_credentials()
            _app = firebase_admin.initialize_app(cred, {"projectId": Config.FIREBASE_PROJECT_ID} if Config.FIREBASE_PROJECT_ID else None)

    _db = firestore.client()
    return _db


def _build_credentials():
    if Config.FIREBASE_SERVICE_ACCOUNT_JSON:
        try:
            info = json.loads(Config.FIREBASE_SERVICE_ACCOUNT_JSON)
        except json.JSONDecodeError as exc:
            raise RuntimeError(
                "FIREBASE_SERVICE_ACCOUNT_JSON geçerli bir JSON değil. "
                "Servis hesabı JSON dosyasının TÜM içeriğini tek satır olarak yapıştırdığınızdan emin olun."
            ) from exc
        return credentials.Certificate(info)

    if Config.FIREBASE_SERVICE_ACCOUNT_KEY_PATH:
        return credentials.Certificate(Config.FIREBASE_SERVICE_ACCOUNT_KEY_PATH)

    raise RuntimeError(
        "Firebase kimlik bilgileri bulunamadı. FIREBASE_SERVICE_ACCOUNT_JSON ya da "
        "FIREBASE_SERVICE_ACCOUNT_KEY_PATH ortam değişkenlerinden birini ayarlayın "
        "(bkz. README.md)."
    )
