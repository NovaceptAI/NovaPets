from datetime import datetime

from ..extensions import db


class Customer(db.Model):
    __tablename__ = "customers"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    phone = db.Column(db.String(20), nullable=False, unique=True, index=True)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    updated_at = db.Column(
        db.DateTime,
        nullable=False,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )

    addresses = db.relationship(
        "Address",
        back_populates="customer",
        cascade="all, delete-orphan",
        lazy="dynamic",
    )
    orders = db.relationship(
        "Order",
        back_populates="customer",
        cascade="all, delete-orphan",
        lazy="dynamic",
    )
