"""The only module that talks to Razorpay."""

import hashlib
import hmac

import razorpay
import requests
from flask import current_app


# Seconds to connect, then to wait for a reply. The customer is watching a spinner.
TIMEOUT = (5, 15)

# A payment that clears later than this is refunded by Razorpay on its own, so
# nobody is charged for a meal they have stopped waiting for.
CAPTURE_WITHIN_MINUTES = 15
REFUND_AFTER_MINUTES = 20


class PaymentConfigurationError(RuntimeError):
    pass


class PaymentVerificationError(RuntimeError):
    pass


class PaymentGatewayError(RuntimeError):
    """Razorpay refused the request or could not be reached."""


def is_test_mode() -> bool:
    return current_app.config["RAZORPAY_KEY_ID"].startswith("rzp_test_")


def is_configured() -> bool:
    """Live payments also need the webhook secret.

    Without the webhook, a customer who pays and closes the page straight away
    would leave no record of the payment here.
    """
    config = current_app.config
    if not config["RAZORPAY_KEY_ID"] or not config["RAZORPAY_KEY_SECRET"]:
        return False
    return is_test_mode() or bool(config["RAZORPAY_WEBHOOK_SECRET"])


def _get_client():
    if not is_configured():
        raise PaymentConfigurationError("Online payment is not available right now.")
    config = current_app.config
    return razorpay.Client(auth=(config["RAZORPAY_KEY_ID"], config["RAZORPAY_KEY_SECRET"]))


def _call(action):
    client = _get_client()
    try:
        return action(client)
    except (
        razorpay.errors.BadRequestError,
        razorpay.errors.GatewayError,
        razorpay.errors.ServerError,
        requests.RequestException,
        ValueError,  # a reply that is not JSON
    ) as error:
        current_app.logger.warning("Razorpay request failed: %s: %s", type(error).__name__, error)
        raise PaymentGatewayError(
            "We couldn't reach the payment service. Please try again in a minute."
        ) from error


def create_razorpay_order(amount: int, receipt: str, notes: dict) -> dict:
    return _call(
        lambda client: client.order.create(
            {
                "amount": amount * 100,
                "currency": "INR",
                "receipt": receipt,
                # Razorpay allows 256 characters a note
                "notes": {key: str(value)[:256] for key, value in notes.items()},
                "payment": {
                    "capture": "automatic",
                    "capture_options": {
                        "automatic_expiry_period": CAPTURE_WITHIN_MINUTES,
                        "manual_expiry_period": REFUND_AFTER_MINUTES,
                        "refund_speed": "normal",
                    },
                },
            },
            timeout=TIMEOUT,
        )
    )


def fetch_order_payments(razorpay_order_id: str) -> list[dict]:
    result = _call(lambda client: client.order.payments(razorpay_order_id, timeout=TIMEOUT))
    return result.get("items") or []


def _matches(secret: str, message: bytes, signature: str) -> bool:
    expected = hmac.new(secret.encode(), message, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected.encode(), str(signature or "").encode())


def verify_payment_signature(razorpay_order_id: str, razorpay_payment_id: str, signature: str) -> None:
    if not is_configured():
        raise PaymentConfigurationError("Online payment is not available right now.")
    message = f"{razorpay_order_id}|{razorpay_payment_id}".encode()
    if not _matches(current_app.config["RAZORPAY_KEY_SECRET"], message, signature):
        raise PaymentVerificationError("We couldn't confirm this payment.")


def verify_webhook_signature(body: bytes, signature: str) -> None:
    secret = current_app.config["RAZORPAY_WEBHOOK_SECRET"]
    if not secret:
        raise PaymentConfigurationError("The payment webhook is not set up.")
    if not _matches(secret, body, signature):
        raise PaymentVerificationError("The webhook signature is not valid.")
