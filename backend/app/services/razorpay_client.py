from flask import current_app


class PaymentConfigurationError(RuntimeError):
    pass


class PaymentVerificationError(RuntimeError):
    pass


def _get_razorpay_module():
    try:
        import razorpay
    except ImportError as error:
        raise PaymentConfigurationError(
            "Razorpay dependencies are not available on the server."
        ) from error

    return razorpay


def _get_client():
    key_id = current_app.config.get("RAZORPAY_KEY_ID", "")
    key_secret = current_app.config.get("RAZORPAY_KEY_SECRET", "")

    if not key_id or not key_secret:
        raise PaymentConfigurationError("Razorpay is not configured on the server.")

    razorpay = _get_razorpay_module()
    return razorpay.Client(auth=(key_id, key_secret))


def create_razorpay_order(amount: int, receipt: str, notes: dict | None = None) -> dict:
    client = _get_client()
    order = client.order.create(
        {
            "amount": amount * 100,
            "currency": "INR",
            "receipt": receipt,
            "notes": notes or {},
        }
    )
    order["key_id"] = current_app.config["RAZORPAY_KEY_ID"]
    return order


def verify_razorpay_signature(razorpay_order_id: str, razorpay_payment_id: str, razorpay_signature: str) -> None:
    razorpay = _get_razorpay_module()
    client = _get_client()
    try:
        client.utility.verify_payment_signature(
            {
                "razorpay_order_id": razorpay_order_id,
                "razorpay_payment_id": razorpay_payment_id,
                "razorpay_signature": razorpay_signature,
            }
        )
    except razorpay.errors.SignatureVerificationError as error:
        raise PaymentVerificationError("Payment signature verification failed.") from error
