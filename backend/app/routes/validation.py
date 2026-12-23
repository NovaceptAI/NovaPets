from flask import Blueprint, request

from ..services.catalog import CatalogError
from ..services.order_rules import OrderValidationError, summarize_cart


validation_bp = Blueprint("validation", __name__)


@validation_bp.post("/checkout/summary")
def checkout_summary():
    payload = request.get_json(silent=True) or {}

    try:
        result = summarize_cart(
            cart_items=payload.get("cartItems", []),
            pincode=payload.get("pincode", ""),
            delivery_time=payload.get("deliveryTime", ""),
        )
    except OrderValidationError as error:
        return {"error": str(error)}, 400
    except CatalogError:
        return {"error": "Pricing is temporarily unavailable. Please try again shortly."}, 503

    return result
