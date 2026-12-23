from ..extensions import db
from ..models import Order, Payment
from ..models.order import OrderStatus, PaymentStatus
from .order_rules import OrderValidationError
from .razorpay_client import PaymentVerificationError, verify_razorpay_signature


def verify_payment(payload: dict) -> dict:
    order_id = payload.get("orderId")
    razorpay_order_id = payload.get("razorpay_order_id", "")
    razorpay_payment_id = payload.get("razorpay_payment_id", "")
    razorpay_signature = payload.get("razorpay_signature", "")

    if not order_id:
        raise OrderValidationError("Order id is required for payment verification.")
    if not razorpay_order_id or not razorpay_payment_id or not razorpay_signature:
        raise OrderValidationError("Incomplete Razorpay payment details.")

    order = Order.query.get(order_id)
    if not order:
        raise OrderValidationError("Order not found.")

    payment = Payment.query.filter_by(order_id=order.id, razorpay_order_id=razorpay_order_id).first()
    if not payment:
        raise OrderValidationError("Payment record not found for this order.")

    verify_razorpay_signature(
        razorpay_order_id=razorpay_order_id,
        razorpay_payment_id=razorpay_payment_id,
        razorpay_signature=razorpay_signature,
    )

    payment.razorpay_payment_id = razorpay_payment_id
    payment.razorpay_signature = razorpay_signature
    payment.status = PaymentStatus.PAID

    order.payment_status = PaymentStatus.PAID
    order.status = OrderStatus.PAID

    db.session.commit()

    return {
        "order": {
            "id": order.id,
            "public_order_id": order.public_order_id,
            "status": order.status,
            "payment_status": order.payment_status,
            "delivery_slot": order.delivery_slot,
            "delivery_window": order.delivery_window,
            "total_amount": order.total_amount,
        },
        "payment": {
            "id": payment.id,
            "status": payment.status,
            "razorpay_order_id": payment.razorpay_order_id,
            "razorpay_payment_id": payment.razorpay_payment_id,
            "amount": payment.amount,
        },
    }
