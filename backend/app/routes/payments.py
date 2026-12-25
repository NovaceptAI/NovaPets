import json

from flask import Blueprint, request

from ..errors import read_json
from ..services.order_rules import OrderValidationError
from ..services.payment_status import check_payment, handle_webhook
from ..services.razorpay_client import is_configured, is_test_mode, verify_webhook_signature


payments_bp = Blueprint("payments", __name__)


@payments_bp.get("/payments/config")
def payment_config():
    """Whether to offer online payment."""
    return (
        {"enabled": is_configured(), "test_mode": is_test_mode()},
        200,
        {"Cache-Control": "no-store"},
    )


@payments_bp.post("/payments/check")
def check_payment_route():
    return check_payment(read_json())


@payments_bp.post("/payments/webhook")
def webhook():
    # The signature covers the exact bytes, so check it before reading the JSON
    body = request.get_data()
    verify_webhook_signature(body, request.headers.get("X-Razorpay-Signature", ""))
    try:
        event = json.loads(body)
    except ValueError:
        event = None
    if not isinstance(event, dict):
        raise OrderValidationError("The webhook is not valid.")
    return {"result": handle_webhook(event)}
