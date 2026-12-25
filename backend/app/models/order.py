from datetime import datetime

from ..extensions import db
from ..utils.ids import generate_public_order_id


class OrderStatus:
    DRAFT = "draft"
    PAYMENT_PENDING = "payment_pending"
    PAID = "paid"
    PAYMENT_FAILED = "payment_failed"
    REFUNDED = "refunded"


class PaymentStatus:
    PENDING = "pending"
    PAID = "paid"
    FAILED = "failed"
    PARTLY_REFUNDED = "partly_refunded"
    REFUNDED = "refunded"


class Order(db.Model):
    __tablename__ = "orders"

    id = db.Column(db.Integer, primary_key=True)
    public_order_id = db.Column(
        db.String(32),
        nullable=False,
        unique=True,
        index=True,
        default=generate_public_order_id,
    )
    customer_id = db.Column(db.Integer, db.ForeignKey("customers.id"), nullable=False, index=True)
    address_id = db.Column(db.Integer, db.ForeignKey("addresses.id"), nullable=False, index=True)
    status = db.Column(db.String(32), nullable=False, default=OrderStatus.DRAFT, index=True)
    payment_status = db.Column(
        db.String(32),
        nullable=False,
        default=PaymentStatus.PENDING,
        index=True,
    )
    subtotal = db.Column(db.Integer, nullable=False, default=0)
    promo_discount = db.Column(db.Integer, nullable=False, default=0)
    delivery_fee = db.Column(db.Integer, nullable=False, default=0)
    total_amount = db.Column(db.Integer, nullable=False, default=0)
    total_items = db.Column(db.Integer, nullable=False, default=0)
    total_protein = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    delivery_slot = db.Column(db.String(32), nullable=False)
    delivery_window = db.Column(db.String(64), nullable=False)
    source = db.Column(db.String(32), nullable=False, default="web")
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    updated_at = db.Column(
        db.DateTime,
        nullable=False,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )

    customer = db.relationship("Customer", back_populates="orders")
    address = db.relationship("Address", back_populates="orders")
    items = db.relationship(
        "OrderItem",
        back_populates="order",
        cascade="all, delete-orphan",
        order_by="OrderItem.id",
    )
    payments = db.relationship(
        "Payment",
        back_populates="order",
        cascade="all, delete-orphan",
        order_by="Payment.id",
    )
