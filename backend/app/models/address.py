from datetime import datetime

from ..extensions import db


class Address(db.Model):
    __tablename__ = "addresses"

    id = db.Column(db.Integer, primary_key=True)
    customer_id = db.Column(db.Integer, db.ForeignKey("customers.id"), nullable=False, index=True)
    address_text = db.Column(db.Text, nullable=False)
    pincode = db.Column(db.String(6), nullable=False, index=True)
    label = db.Column(db.String(100), nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    customer = db.relationship("Customer", back_populates="addresses")
    orders = db.relationship("Order", back_populates="address", lazy="dynamic")
