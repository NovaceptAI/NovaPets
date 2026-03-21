from flask import Flask

from .config import Config
from .extensions import db, migrate
from .routes.health import health_bp


def create_app(config_object=Config):
    app = Flask(__name__)
    app.config.from_object(config_object)

    db.init_app(app)
    migrate.init_app(app, db)

    app.register_blueprint(health_bp, url_prefix="/api")

    @app.get("/api")
    def api_root():
        return {
            "service": "novapets-api",
            "status": "ok",
            "environment": app.config["FLASK_ENV"],
        }

    return app
