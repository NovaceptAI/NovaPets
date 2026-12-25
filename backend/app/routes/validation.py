from flask import Blueprint

from ..errors import read_json
from ..services.order_rules import summarize_cart


validation_bp = Blueprint("validation", __name__)


@validation_bp.post("/checkout/summary")
def checkout_summary():
    payload = read_json()
    return summarize_cart(cart_items=payload.get("cartItems"), pincode=payload.get("pincode"))
