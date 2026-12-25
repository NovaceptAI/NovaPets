from flask import Blueprint

from ..errors import read_json
from ..services.order_creation import create_payment_order


orders_bp = Blueprint("orders", __name__)


@orders_bp.post("/orders/create")
def create_order():
    return create_payment_order(read_json()), 201
