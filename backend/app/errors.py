"""JSON error replies for every /api route."""

from flask import current_app, request
from werkzeug.exceptions import HTTPException

from .extensions import db
from .services.catalog import CatalogError
from .services.order_rules import OrderChangedError, OrderValidationError
from .services.razorpay_client import (
    PaymentConfigurationError,
    PaymentGatewayError,
    PaymentVerificationError,
)


def read_json() -> dict:
    """The request body as a dict. Anything else is a client mistake, not a crash."""
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        raise OrderValidationError("The request is not valid.")
    return payload


def register_error_handlers(app):
    def reply(status):
        return lambda error: ({"error": str(error)}, status)

    app.register_error_handler(OrderValidationError, reply(400))
    app.register_error_handler(PaymentVerificationError, reply(400))
    app.register_error_handler(OrderChangedError, reply(409))
    app.register_error_handler(PaymentGatewayError, reply(502))
    app.register_error_handler(PaymentConfigurationError, reply(503))

    @app.errorhandler(CatalogError)
    def catalog_error(error):
        current_app.logger.error("Price catalog problem: %s", error)
        return {"error": "Pricing is temporarily unavailable. Please try again shortly."}, 503

    @app.errorhandler(HTTPException)
    def http_error(error):
        return {"error": error.description}, error.code

    @app.errorhandler(Exception)
    def unexpected_error(error):
        db.session.rollback()
        current_app.logger.exception("Unexpected error on %s", request.path)
        return {"error": "Something went wrong on our side. Please try again."}, 500
