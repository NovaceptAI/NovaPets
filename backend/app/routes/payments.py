from flask import Blueprint, request

from ..services.order_rules import OrderValidationError
from ..services.payment_verification import verify_payment
from ..services.razorpay_client import PaymentConfigurationError, PaymentVerificationError


payments_bp = Blueprint("payments", __name__)


@payments_bp.post("/payments/verify")
def verify_payment_route():
    payload = request.get_json(silent=True) or {}

    try:
        result = verify_payment(payload)
    except OrderValidationError as error:
        return {"error": str(error)}, 400
    except PaymentVerificationError as error:
        return {"error": str(error)}, 400
    except PaymentConfigurationError as error:
        return {"error": str(error)}, 503

    return result
