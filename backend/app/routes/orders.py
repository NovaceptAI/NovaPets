from flask import Blueprint, request

from ..services.catalog import CatalogError
from ..services.order_creation import create_draft_order, create_payment_order
from ..services.order_rules import OrderValidationError
from ..services.razorpay_client import PaymentConfigurationError


orders_bp = Blueprint("orders", __name__)


@orders_bp.post("/orders/create")
def create_order():
    payload = request.get_json(silent=True) or {}

    try:
        result = create_payment_order(payload)
    except OrderValidationError as error:
        return {"error": str(error)}, 400
    except PaymentConfigurationError as error:
        return {"error": str(error)}, 503
    except CatalogError:
        return {"error": "Pricing is temporarily unavailable. Please try again shortly."}, 503

    return result, 201


@orders_bp.post("/orders/create-draft")
def create_order_draft():
    payload = request.get_json(silent=True) or {}

    try:
        result = create_draft_order(payload)
    except OrderValidationError as error:
        return {"error": str(error)}, 400
    except CatalogError:
        return {"error": "Pricing is temporarily unavailable. Please try again shortly."}, 503

    return result, 201
