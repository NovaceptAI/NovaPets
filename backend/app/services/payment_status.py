"""Decides when an order counts as paid.

There are three ways to find out, and any of them may come first, more than
once, or not at all: the customer's browser, a check with Razorpay, and the
webhook. They all end in _apply_payment.
"""

from datetime import datetime, timezone

from flask import current_app

from ..extensions import db
from ..models import Payment
from ..models.order import OrderStatus, PaymentStatus
from .order_creation import describe_deadline
from .order_rules import OrderValidationError
from .razorpay_client import fetch_order_payments, verify_payment_signature


SETTLED = {PaymentStatus.PAID, PaymentStatus.PARTLY_REFUNDED, PaymentStatus.REFUNDED}


def _find_payment(razorpay_order_id: str) -> Payment | None:
    """The payment row, locked so two notices can't change it at once."""
    return (
        Payment.query.filter_by(razorpay_order_id=razorpay_order_id)
        .populate_existing()
        .with_for_update()
        .first()
    )


def _apply_payment(payment: Payment, entity: dict) -> None:
    """Update our records from Razorpay's own description of a payment."""
    order = payment.order
    status = entity.get("status")

    # Razorpay marks a fully refunded payment "refunded"
    if status in ("captured", "refunded"):
        if entity.get("amount") != payment.amount * 100 or entity.get("currency") != "INR":
            current_app.logger.error(
                "Payment %s does not match order %s", entity.get("id"), order.public_order_id
            )
            return

        if payment.status in SETTLED and payment.razorpay_payment_id != entity.get("id"):
            current_app.logger.error(
                "Order %s has a second payment, %s. Check it in Razorpay.",
                order.public_order_id,
                entity.get("id"),
            )
            return

        refunded = entity.get("amount_refunded") or 0
        if refunded >= payment.amount * 100:
            new_status = PaymentStatus.REFUNDED
        elif refunded:
            new_status = PaymentStatus.PARTLY_REFUNDED
        else:
            new_status = PaymentStatus.PAID

        # Notices can arrive out of order. An old "captured" must not undo a refund.
        rank = [PaymentStatus.PAID, PaymentStatus.PARTLY_REFUNDED, PaymentStatus.REFUNDED]
        if payment.status in rank and rank.index(payment.status) >= rank.index(new_status):
            return

        if payment.status not in SETTLED:
            # The two hours run from the payment, however late we hear about it
            started = entity.get("created_at")
            paid_at = datetime.fromtimestamp(started, timezone.utc) if started else datetime.now(timezone.utc)
            order.delivery_window = describe_deadline(paid_at)

        payment.razorpay_payment_id = entity["id"]
        payment.status = new_status
        order.payment_status = new_status
        order.status = (
            OrderStatus.REFUNDED if new_status == PaymentStatus.REFUNDED else OrderStatus.PAID
        )
    elif status == "failed" and payment.status == PaymentStatus.PENDING:
        # The customer can still try again on the same order
        payment.status = PaymentStatus.FAILED
        order.payment_status = PaymentStatus.FAILED
        order.status = OrderStatus.PAYMENT_FAILED


def _describe(payment: Payment) -> dict:
    return {
        "paid": payment.status in SETTLED,
        "status": payment.status,
        "public_order_id": payment.order.public_order_id,
        "delivery_window": payment.order.delivery_window,
    }


def check_payment(payload: dict) -> dict:
    """Ask Razorpay whether an order has been paid.

    With a signature this follows a finished checkout. Without one it follows
    a closed checkout, where the money may still have gone through.
    """
    razorpay_order_id = payload.get("razorpay_order_id")
    if not isinstance(razorpay_order_id, str) or not razorpay_order_id:
        raise OrderValidationError("Incomplete payment details.")

    if payload.get("razorpay_signature"):
        verify_payment_signature(
            razorpay_order_id,
            str(payload.get("razorpay_payment_id") or ""),
            payload["razorpay_signature"],
        )

    payment = Payment.query.filter_by(razorpay_order_id=razorpay_order_id).first()
    if payment is None:
        raise OrderValidationError("We couldn't find this order.")
    if payment.status in SETTLED:
        return _describe(payment)

    # Ask before taking the lock, so a slow reply never holds up the webhook
    attempts = fetch_order_payments(razorpay_order_id)
    captured = [entity for entity in attempts if entity.get("status") in ("captured", "refunded")]
    # "authorized" is money the bank has approved. "created" is only an attempt, often abandoned.
    in_progress = any(entity.get("status") == "authorized" for entity in attempts)

    payment = _find_payment(razorpay_order_id)
    if captured:
        _apply_payment(payment, captured[0])
    db.session.commit()

    result = _describe(payment)
    result["in_progress"] = in_progress and not result["paid"]
    return result


def handle_webhook(event: dict) -> str:
    """Apply one webhook event. Returns a word for the log."""
    name = event.get("event")
    if name not in ("payment.captured", "order.paid", "payment.failed", "refund.processed"):
        return "ignored"

    entity = ((event.get("payload") or {}).get("payment") or {}).get("entity") or {}
    razorpay_order_id = entity.get("order_id")
    payment = _find_payment(razorpay_order_id) if razorpay_order_id else None
    if payment is None:
        # The account is shared, so payments for the other sites arrive here too
        db.session.rollback()
        return "not ours"

    _apply_payment(payment, entity)
    db.session.commit()
    current_app.logger.info("Webhook %s: order %s is %s", name, payment.order.public_order_id, payment.status)
    return payment.status
