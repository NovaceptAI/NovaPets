import re
from datetime import datetime, timedelta
from decimal import Decimal
from typing import Any

from flask import current_app
from sqlalchemy.exc import IntegrityError

from ..constants.delivery import DELIVERY_HOURS
from ..extensions import db
from ..models import Address, Customer, Order, OrderItem, Payment
from ..models.order import OrderStatus, PaymentStatus
from .order_rules import (
    DELHI_TIME,
    OrderChangedError,
    OrderValidationError,
    is_open,
    summarize_cart,
)
from .razorpay_client import (
    PaymentConfigurationError,
    PaymentGatewayError,
    create_razorpay_order,
    is_configured,
    is_test_mode,
)


# Several sites share one Razorpay account. This says which one a payment is for.
SITE = "novapets.in"


def _read_text(raw: Any, max_length: int, missing: str) -> str:
    """Trimmed text without control characters, which Postgres can refuse."""
    text = raw if isinstance(raw, str) else ""
    text = re.sub(r"[\x00-\x09\x0b-\x1f\x7f]", " ", text).strip()
    if not text:
        raise OrderValidationError(missing)
    if len(text) > max_length:
        raise OrderValidationError(f"Please keep each answer under {max_length} characters.")
    return text


def _read_phone(raw: Any) -> str:
    digits = re.sub(r"\D", "", str(raw or ""))
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    elif len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]
    if not re.fullmatch(r"[6-9][0-9]{9}", digits):
        raise OrderValidationError("Please enter a valid 10-digit mobile number.")
    return digits


def _read_pincode(raw: Any) -> str:
    pincode = str(raw or "").strip()
    if not re.fullmatch(r"[0-9]{6}", pincode):
        raise OrderValidationError("Please enter a valid 6-digit pincode.")
    return pincode


def _get_or_create_customer(name: str, phone: str) -> Customer:
    """Find the customer by phone. An existing customer keeps the name already on file.

    Anyone can type any phone number, so an order must not rename somebody
    else. The name for this order is kept on its address.
    """
    customer = Customer.query.filter_by(phone=phone).first()
    if customer:
        return customer

    try:
        with db.session.begin_nested():
            customer = Customer(name=name, phone=phone)
            db.session.add(customer)
        return customer
    except IntegrityError:
        # Two orders from a new phone number at the same moment
        return Customer.query.filter_by(phone=phone).one()


def describe_deadline(paid_at: datetime) -> str:
    """For example "Sat 26 Dec 2026, by 3:45 PM"."""
    due = paid_at.astimezone(DELHI_TIME) + timedelta(hours=DELIVERY_HOURS)
    return f"{due:%a} {due.day} {due:%b %Y}, by {due.hour % 12 or 12}:{due:%M %p}"


def _describe_items(items: list[dict]) -> str:
    return ", ".join(
        f"{item['quantity']} x {item['display_name']}{' ' + item['size'] if item['size'] else ''}"
        for item in items
    )


def create_payment_order(payload: dict) -> dict:
    """Save the order, then ask Razorpay for somewhere to pay it.

    Saving first means every payment has an order here to belong to.
    """
    if not is_configured():
        raise PaymentConfigurationError("Online payment is not available right now.")
    test_mode = is_test_mode()
    if test_mode and payload.get("testMode") is not True:
        # Test keys take no money, so a real customer must never get this far
        raise PaymentConfigurationError("Online payment is not available right now.")

    details = payload.get("customer")
    if not isinstance(details, dict):
        details = {}
    name = _read_text(details.get("name"), 100, "Please enter your name.")
    phone = _read_phone(details.get("phone"))
    address_text = _read_text(details.get("address"), 500, "Please enter your delivery address.")
    pincode = _read_pincode(details.get("pincode"))

    # The kitchen has to be open, except when trying out test payments
    if not test_mode and not is_open():
        raise OrderValidationError("We take orders from 8 AM to 8 PM. Please come back when we open.")

    cart = summarize_cart(cart_items=payload.get("cartItems"), pincode=pincode)
    summary = cart["summary"]
    if payload.get("expectedTotal") != summary["total_amount"]:
        # Never charge a different amount than the form showed
        raise OrderChangedError(
            f"A price has changed and this order now comes to \u20b9{summary['total_amount']}. "
            "Please remove the items from your cart and add them again."
        )

    customer = _get_or_create_customer(name=name, phone=phone)
    order = Order(
        customer=customer,
        address=Address(customer=customer, address_text=address_text, pincode=pincode, label=name),
        status=OrderStatus.PAYMENT_PENDING,
        payment_status=PaymentStatus.PENDING,
        subtotal=summary["subtotal"],
        promo_discount=0,
        delivery_fee=summary["delivery_fee"],
        total_amount=summary["total_amount"],
        total_items=summary["total_items"],
        total_protein=Decimal(str(summary["total_protein"])),
        delivery_slot="on_demand",
        # Becomes a clock time once the order is paid
        delivery_window=f"Within {DELIVERY_HOURS} hours of payment",
        source="web-test" if test_mode else "web",
        items=[
            OrderItem(
                item_type=item["item_type"],
                item_name=item["display_name"],
                quantity=item["quantity"],
                unit_price=item["unit_price"],
                line_total=item["line_total"],
                item_payload_json=item["details"],
            )
            for item in cart["items"]
        ],
    )
    db.session.add(order)
    db.session.commit()

    try:
        razorpay_order = create_razorpay_order(
            amount=order.total_amount,
            receipt=order.public_order_id,
            # Shown beside the payment in the Razorpay dashboard
            notes={
                "site": SITE,
                "order": order.public_order_id,
                "name": name,
                "phone": phone,
                "address": f"{address_text}, {pincode}",
                "delivery": order.delivery_window,
                "items": _describe_items(cart["items"]),
            },
        )
    except PaymentGatewayError:
        order.status = OrderStatus.PAYMENT_FAILED
        order.payment_status = PaymentStatus.FAILED
        db.session.commit()
        raise

    db.session.add(
        Payment(
            order=order,
            razorpay_order_id=razorpay_order["id"],
            amount=order.total_amount,
            status=PaymentStatus.PENDING,
        )
    )
    db.session.commit()

    return {
        "order": {
            "public_order_id": order.public_order_id,
            "total_amount": order.total_amount,
        },
        "payment": {
            "key_id": current_app.config["RAZORPAY_KEY_ID"],
            "razorpay_order_id": razorpay_order["id"],
            "amount": razorpay_order["amount"],
            "currency": razorpay_order["currency"],
        },
    }
