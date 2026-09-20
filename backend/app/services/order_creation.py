from datetime import datetime
from decimal import Decimal

from ..extensions import db
from ..models import Address, Customer, Order, OrderItem, Payment
from ..models.order import OrderStatus, PaymentStatus
from .order_rules import OrderValidationError, summarize_cart
from .razorpay_client import PaymentConfigurationError, create_razorpay_order


def _normalize_name(name: str) -> str:
    normalized = (name or "").strip()
    if not normalized:
        raise OrderValidationError("Please enter your name.")
    return normalized


def _normalize_phone(phone: str) -> str:
    digits_only = "".join(char for char in str(phone or "") if char.isdigit())
    if len(digits_only) != 10:
        raise OrderValidationError("Please enter a valid 10-digit phone number.")
    return digits_only


def _normalize_address(address: str) -> str:
    normalized = (address or "").strip()
    if not normalized:
        raise OrderValidationError("Please enter your delivery address.")
    return normalized


def _normalize_pincode(pincode: str) -> str:
    digits_only = "".join(char for char in str(pincode or "") if char.isdigit())
    if len(digits_only) != 6:
        raise OrderValidationError("Please enter a valid 6-digit pincode.")
    return digits_only


def _get_or_create_customer(name: str, phone: str) -> Customer:
    customer = Customer.query.filter_by(phone=phone).first()
    if customer:
        customer.name = name
        customer.updated_at = datetime.utcnow()
        return customer

    customer = Customer(name=name, phone=phone)
    db.session.add(customer)
    db.session.flush()
    return customer


def _create_address(customer: Customer, address_text: str, pincode: str) -> Address:
    address = Address(
        customer_id=customer.id,
        address_text=address_text,
        pincode=pincode,
    )
    db.session.add(address)
    db.session.flush()
    return address


def create_draft_order(payload: dict) -> dict:
    customer_payload = payload.get("customer") or {}
    name = _normalize_name(customer_payload.get("name", ""))
    phone = _normalize_phone(customer_payload.get("phone", ""))
    address_text = _normalize_address(customer_payload.get("address", ""))
    pincode = _normalize_pincode(customer_payload.get("pincode", ""))
    delivery_time = payload.get("deliveryTime", "")

    summary_result = summarize_cart(
        cart_items=payload.get("cartItems", []),
        pincode=pincode,
        delivery_time=delivery_time,
    )

    customer = _get_or_create_customer(name=name, phone=phone)
    address = _create_address(customer=customer, address_text=address_text, pincode=pincode)

    summary = summary_result["summary"]
    delivery = summary_result["delivery"]

    order = Order(
        customer_id=customer.id,
        address_id=address.id,
        status=OrderStatus.PAYMENT_PENDING,
        payment_status=PaymentStatus.PENDING,
        subtotal=summary["subtotal"],
        promo_discount=summary["promo_discount"],
        delivery_fee=summary["delivery_fee"],
        total_amount=summary["total_amount"],
        total_items=summary["total_items"],
        total_protein=Decimal(str(summary["total_protein"])),
        delivery_slot=delivery["delivery_time"],
        delivery_window=delivery["window"],
        source="web",
    )
    db.session.add(order)
    db.session.flush()

    for item in summary_result["items"]:
        order_item = OrderItem(
            order_id=order.id,
            item_type=item["item_type"],
            item_name=item["display_name"],
            quantity=item["quantity"],
            unit_price=item["unit_price"],
            line_total=item["line_total"],
            item_payload_json=item["payload"],
        )
        db.session.add(order_item)

    db.session.commit()

    return {
        "order": {
            "id": order.id,
            "public_order_id": order.public_order_id,
            "status": order.status,
            "payment_status": order.payment_status,
            "delivery_slot": order.delivery_slot,
            "delivery_window": order.delivery_window,
        },
        "customer": {
            "id": customer.id,
            "name": customer.name,
            "phone": customer.phone,
        },
        "address": {
            "id": address.id,
            "address_text": address.address_text,
            "pincode": address.pincode,
        },
        "summary": summary,
        "delivery": delivery,
    }


def create_payment_order(payload: dict) -> dict:
    customer_payload = payload.get("customer") or {}
    name = _normalize_name(customer_payload.get("name", ""))
    phone = _normalize_phone(customer_payload.get("phone", ""))
    address_text = _normalize_address(customer_payload.get("address", ""))
    pincode = _normalize_pincode(customer_payload.get("pincode", ""))
    delivery_time = payload.get("deliveryTime", "")

    summary_result = summarize_cart(
        cart_items=payload.get("cartItems", []),
        pincode=pincode,
        delivery_time=delivery_time,
    )

    try:
        razorpay_order = create_razorpay_order(
            amount=summary_result["summary"]["total_amount"],
            receipt=f"novapets-{datetime.utcnow().strftime('%Y%m%d%H%M%S')}",
            notes={
                "customer_name": name,
                "customer_phone": phone,
                "delivery_time": delivery_time,
                "pincode": pincode,
            },
        )
    except PaymentConfigurationError:
        raise

    customer = _get_or_create_customer(name=name, phone=phone)
    address = _create_address(customer=customer, address_text=address_text, pincode=pincode)

    summary = summary_result["summary"]
    delivery = summary_result["delivery"]

    order = Order(
        customer_id=customer.id,
        address_id=address.id,
        status=OrderStatus.PAYMENT_PENDING,
        payment_status=PaymentStatus.PENDING,
        subtotal=summary["subtotal"],
        promo_discount=summary["promo_discount"],
        delivery_fee=summary["delivery_fee"],
        total_amount=summary["total_amount"],
        total_items=summary["total_items"],
        total_protein=Decimal(str(summary["total_protein"])),
        delivery_slot=delivery["delivery_time"],
        delivery_window=delivery["window"],
        source="web",
    )
    db.session.add(order)
    db.session.flush()

    for item in summary_result["items"]:
        order_item = OrderItem(
            order_id=order.id,
            item_type=item["item_type"],
            item_name=item["display_name"],
            quantity=item["quantity"],
            unit_price=item["unit_price"],
            line_total=item["line_total"],
            item_payload_json=item["payload"],
        )
        db.session.add(order_item)

    payment = Payment(
        order_id=order.id,
        razorpay_order_id=razorpay_order["id"],
        amount=summary["total_amount"],
        status=PaymentStatus.PENDING,
    )
    db.session.add(payment)
    db.session.commit()

    return {
        "order": {
            "id": order.id,
            "public_order_id": order.public_order_id,
            "status": order.status,
            "payment_status": order.payment_status,
            "delivery_slot": order.delivery_slot,
            "delivery_window": order.delivery_window,
        },
        "customer": {
            "id": customer.id,
            "name": customer.name,
            "phone": customer.phone,
        },
        "address": {
            "id": address.id,
            "address_text": address.address_text,
            "pincode": address.pincode,
        },
        "summary": summary,
        "delivery": delivery,
        "payment": {
            "id": payment.id,
            "provider": "razorpay",
            "key_id": razorpay_order["key_id"],
            "razorpay_order_id": razorpay_order["id"],
            "amount": razorpay_order["amount"],
            "currency": razorpay_order["currency"],
        },
    }
