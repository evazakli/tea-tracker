"""
Genel CRUD Blueprint üreticisi (Firestore).

Her kaynak (bahçe, personel, görev, vb.) aynı örüntüyü izler:
  GET    /api/<resource>          -> liste (opsiyonel filtrelerle)
  GET    /api/<resource>/<id>     -> tekil kayıt
  POST   /api/<resource>          -> yeni kayıt oluştur
  PUT    /api/<resource>/<id>     -> kayıt güncelle
  DELETE /api/<resource>/<id>     -> kayıt sil

Firestore şemasız (NoSQL) olduğu için burada SQL tablosu yerine bir
"collection" ile çalışılır. Her doküman kimliği (document id) yanıtlarda
"id" alanı olarak döndürülür ki frontend hiç değişmeden çalışabilsin.
"""
from flask import Blueprint, jsonify, request

from ..firebase_client import get_db


def _doc_to_dict(doc):
    data = doc.to_dict() or {}
    data["id"] = doc.id
    return data


def _coerce_filter_value(value: str):
    """Query string değerini uygun Python tipine çevirir (Firestore eşitlik
    filtresi tip duyarlıdır: '1' (string) ile 1 (int) eşleşmez)."""
    if value.lower() in ("true", "false"):
        return value.lower() == "true"
    try:
        if "." in value:
            return float(value)
        return int(value)
    except ValueError:
        return value


def make_crud_blueprint(name: str, table: str, filterable_fields: list[str] | None = None) -> Blueprint:
    bp = Blueprint(name, __name__, url_prefix=f"/api/{table}")
    filterable_fields = filterable_fields or []

    @bp.get("")
    def list_all():
        query = get_db().collection(table)
        for field in filterable_fields:
            value = request.args.get(field)
            if value is not None:
                query = query.where(field, "==", _coerce_filter_value(value))

        limit = request.args.get("limit")
        if limit:
            query = query.limit(int(limit))

        docs = query.stream()
        return jsonify([_doc_to_dict(d) for d in docs])

    @bp.get("/<record_id>")
    def get_one(record_id):
        doc = get_db().collection(table).document(record_id).get()
        if not doc.exists:
            return jsonify({"error": "Kayıt bulunamadı"}), 404
        return jsonify(_doc_to_dict(doc))

    @bp.post("")
    def create():
        payload = request.get_json(force=True) or {}
        payload.pop("id", None)  # Firestore doküman kimliğini kendisi üretir
        _, doc_ref = get_db().collection(table).add(payload)
        created = doc_ref.get()
        return jsonify(_doc_to_dict(created)), 201

    @bp.put("/<record_id>")
    def update(record_id):
        payload = request.get_json(force=True) or {}
        payload.pop("id", None)
        doc_ref = get_db().collection(table).document(record_id)
        doc_ref.update(payload)
        updated = doc_ref.get()
        return jsonify(_doc_to_dict(updated))

    @bp.delete("/<record_id>")
    def delete(record_id):
        get_db().collection(table).document(record_id).delete()
        return jsonify({"deleted": record_id})

    return bp
