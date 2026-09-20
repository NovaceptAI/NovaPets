from dataclasses import dataclass
from typing import Any

from flask import current_app

from ..constants.delivery import DELHI_PINCODES, DELIVERY_WINDOW_BY_SLOT, SOUTH_DELHI_PINCODES


class OrderValidationError(ValueError):
    pass


@dataclass(frozen=True)
class DeliveryWindowResult:
    is_valid: bool
    is_south_delhi: bool
    window: str
    error: str = ""


def round_currency(amount: float) -> int:
    return int(round(amount))


def normalize_quantity(raw_quantity: Any) -> int:
    try:
        quantity = int(raw_quantity)
    except (TypeError, ValueError):
        return 1
    return quantity if quantity > 0 else 1


def normalize_price(raw_price: Any) -> int:
    try:
        return max(0, round_currency(float(raw_price)))
    except (TypeError, ValueError):
        raise OrderValidationError("Each cart item must include a valid non-negative price.")


def normalize_protein(raw_protein: Any) -> float:
    try:
        protein = float(raw_protein or 0)
    except (TypeError, ValueError):
        return 0.0
    return round(max(0.0, protein), 1)


def normalize_cart_item(item: dict[str, Any], index: int) -> dict[str, Any]:
    if not isinstance(item, dict):
        raise OrderValidationError(f"Cart item #{index + 1} is invalid.")

    quantity = normalize_quantity(item.get("quantity", 1))
    unit_price = normalize_price(item.get("price"))
    macros = item.get("macros") or {}
    unit_protein = normalize_protein(macros.get("protein_g", macros.get("protein", 0)))
    size = str(
        item.get("size")
        or item.get("selectedSize")
        or item.get("sizeLabel")
        or item.get("tier")
        or ""
    ).upper()

    display_name = item.get("displayName") or item.get("name")
    if not display_name:
        raise OrderValidationError(f"Cart item #{index + 1} is missing a name.")

    item_type = "menu_item" if item.get("menuItem") else "custom_meal"

    return {
        "index": index,
        "item_type": item_type,
        "display_name": display_name,
        "quantity": quantity,
        "unit_price": unit_price,
        "line_total": unit_price * quantity,
        "size": size,
        "unit_protein": unit_protein,
        "line_protein": round(unit_protein * quantity, 1),
        "payload": item,
    }


def normalize_cart_items(cart_items: list[dict[str, Any]]) -> list[dict[str, Any]]:
    if not isinstance(cart_items, list) or not cart_items:
        raise OrderValidationError("Cart must contain at least one item.")

    return [normalize_cart_item(item, index) for index, item in enumerate(cart_items)]


def get_delivery_window(pincode: str | int, delivery_time: str) -> DeliveryWindowResult:
    try:
        pincode_num = int(str(pincode))
    except (TypeError, ValueError):
        return DeliveryWindowResult(
            is_valid=False,
            is_south_delhi=False,
            window="",
            error="Please enter a valid 6-digit pincode.",
        )

    if pincode_num not in DELHI_PINCODES:
        return DeliveryWindowResult(
            is_valid=False,
            is_south_delhi=False,
            window="",
            error="Sorry, we currently deliver only within Delhi. Please enter a valid Delhi pincode.",
        )

    if delivery_time not in DELIVERY_WINDOW_BY_SLOT:
        return DeliveryWindowResult(
            is_valid=False,
            is_south_delhi=False,
            window="",
            error="Please select a valid delivery slot.",
        )

    is_south_delhi = pincode_num in SOUTH_DELHI_PINCODES

    return DeliveryWindowResult(
        is_valid=True,
        is_south_delhi=is_south_delhi,
        window=DELIVERY_WINDOW_BY_SLOT[delivery_time][is_south_delhi],
    )


def get_promo_discount_amount(amount: int) -> int:
    promo_percent = current_app.config["BOWL_PROMO_PERCENT"]
    return round_currency(amount * (promo_percent / 100))


def calculate_delivery_fee(subtotal: int, delivery_window: DeliveryWindowResult) -> int:
    if not delivery_window.is_valid:
        raise OrderValidationError(delivery_window.error or "Delivery window is invalid.")

    if delivery_window.is_south_delhi:
        return 0 if subtotal >= 100 else 60

    if subtotal >= 500:
        return 0
    if subtotal < 200:
        return 60
    return 40


def summarize_cart(cart_items: list[dict[str, Any]], pincode: str | int, delivery_time: str) -> dict[str, Any]:
    normalized_items = normalize_cart_items(cart_items)
    delivery_window = get_delivery_window(pincode, delivery_time)
    if not delivery_window.is_valid:
        raise OrderValidationError(delivery_window.error)

    subtotal = sum(item["line_total"] for item in normalized_items)
    promo_eligible_subtotal = sum(
        item["line_total"] for item in normalized_items if item["size"] != "XS"
    )
    has_promo_eligible_items = promo_eligible_subtotal > 0
    promo_discount = get_promo_discount_amount(promo_eligible_subtotal)
    food_total = subtotal - promo_discount
    delivery_fee = calculate_delivery_fee(subtotal, delivery_window)
    total_amount = food_total + delivery_fee
    total_items = sum(item["quantity"] for item in normalized_items)
    total_protein = round(sum(item["line_protein"] for item in normalized_items), 1)

    return {
        "items": normalized_items,
        "summary": {
            "subtotal": subtotal,
            "promo_percent": current_app.config["BOWL_PROMO_PERCENT"],
            "promo_eligible_subtotal": promo_eligible_subtotal,
            "has_promo_eligible_items": has_promo_eligible_items,
            "promo_discount": promo_discount,
            "food_total": food_total,
            "delivery_fee": delivery_fee,
            "total_amount": total_amount,
            "total_items": total_items,
            "total_protein": total_protein,
        },
        "delivery": {
            "pincode": str(pincode),
            "delivery_time": delivery_time,
            "window": delivery_window.window,
            "is_south_delhi": delivery_window.is_south_delhi,
        },
    }
