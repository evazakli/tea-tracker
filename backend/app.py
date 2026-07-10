from flask import Flask, jsonify
from flask_cors import CORS

from .config import Config
from .routes import register_routes


def create_app() -> Flask:
    app = Flask(__name__)
    app.config.from_object(Config)
    CORS(app, resources={r"/api/*": {"origins": Config.CORS_ORIGINS}})

    register_routes(app)

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "service": "cay-tarimi-takip-api"})

    @app.errorhandler(Exception)
    def handle_error(err):
        # Basit merkezi hata yakalama - CV/demo projesi için yeterli detay verir
        return jsonify({"error": str(err)}), 500

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=Config.DEBUG)
