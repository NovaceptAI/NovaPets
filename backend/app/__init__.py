from flask import Flask

from .config import Config
from .errors import register_error_handlers
from .extensions import db, migrate
from .models import Address, Customer, Order, OrderItem, Payment
from .routes.health import health_bp
from .routes.orders import orders_bp
from .routes.payments import payments_bp
from .routes.validation import validation_bp


def create_app(config_object=Config):
    app = Flask(__name__)
    app.config.from_object(config_object)

    db.init_app(app)
    migrate.init_app(app, db)

    register_error_handlers(app)

    app.register_blueprint(health_bp, url_prefix="/api")
    app.register_blueprint(orders_bp, url_prefix="/api")
    app.register_blueprint(payments_bp, url_prefix="/api")
    app.register_blueprint(validation_bp, url_prefix="/api")

    @app.get("/api")
    def api_root():
        return {
            "service": "novapets-api",
            "status": "ok",
            "environment": app.config["FLASK_ENV"],
        }

    @app.cli.command("init-db")
    def init_db_command():
        db.create_all()
        print("Initialized NovaPets database tables.")

    return app
