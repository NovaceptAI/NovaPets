from dataclasses import dataclass
from typing import Any

from ..constants.delivery import DELHI_PINCODES, DELIVERY_WINDOW_BY_SLOT, SOUTH_DELHI_PINCODES
from .catalog import PriceLookupError, price_custom_meal, price_menu_item


class OrderValidationError(ValueError):
    pass


MAX_ITEM_QUANTITY = 50
MAX_CART_ITEMS = 50


@dataclass(frozen=True)
class DeliveryWindowResult:
    is_valid: bool
    is_south_delhi: bool
    window: str
    error: str = ""


def normalize_quantity(raw_quantity: Any) -> int:
    try:
        quantity = int(raw_quantity)
    except (TypeError, ValueError):
        return 1
    if quantity < 1:
        return 1
    if quantity > MAX_ITEM_QUANTITY:
        raise OrderValidationError(
            f"You can order at most {MAX_ITEM_QUANTITY} of a single item."
        )
    return quantity


def normalize_protein(raw_protein: Any) -> float:
    try:
        protein = float(raw_protein or 0)
    except (TypeError, ValueError):
        return 0.0
    return round(max(0.0, protein), 1)


def _read_egg_count(raw_eggs: Any) -> int:
    try:
        eggs = int(raw_eggs or 0)
    except (TypeError, ValueError):
        raise OrderValidationError("Egg topper count is invalid.") from None
    return max(0, eggs)


def _read_size(item: dict[str, Any]) -> str:
    return str(
        item.get("size")
        or item.get("selectedSize")
        or item.get("sizeLabel")
        or item.get("tier")
        or ""
    ).upper()


def normalize_cart_item(item: dict[str, Any], index: int) -> dict[str, Any]:
    """Price a cart item from the catalog.

    Any `price` supplied by the client is ignored; the server decides what an
    item costs from its id, size and toppers (menu bowls) or from its
    ingredient selections (custom meals).
    """
    if not isinstance(item, dict):
        raise OrderValidationError(f"Cart item #{index + 1} is invalid.")

    quantity = normalize_quantity(item.get("quantity", 1))
    position = f"Cart item #{index + 1}"

    if item.get("menuItem"):
        item_type = "menu_item"
        item_id = str(item.get("itemId") or "").strip()
        if not item_id:
            raise OrderValidationError(f"{position} is missing its menu item id.")

        toppers = item.get("toppers") or {}
        try:
            priced = price_menu_item(
                item_id=item_id,
                size=_read_size(item),
                egg_count=_read_egg_count(toppers.get("eggs")),
                fruit_selected=bool(toppers.get("fruit")),
                with_chicken=bool(item.get("withChicken")),
            )
        except PriceLookupError as error:
            raise OrderValidationError(f"{position}: {error}") from error

        display_name = priced["name"]
        size = priced["size"]
        unit_price = priced["unit_price"]
        unit_protein = priced["unit_protein"]
    else:
        item_type = "custom_meal"
        selections = item.get("selections")
        if not isinstance(selections, dict):
            raise OrderValidationError(f"{position} is missing its custom meal selections.")

        try:
            unit_price = price_custom_meal(selections)
        except PriceLookupError as error:
            raise OrderValidationError(f"{position}: {error}") from error

        display_name = str(item.get("displayName") or item.get("name") or "").strip() or "Custom Meal"
        size = _read_size(item)
        # Custom-meal macros are still computed by the storefront; only the
        # price is authoritative here.
        macros = item.get("macros") or {}
        unit_protein = normalize_protein(macros.get("protein_g", macros.get("protein", 0)))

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
    if len(cart_items) > MAX_CART_ITEMS:
        raise OrderValidationError(f"A cart can hold at most {MAX_CART_ITEMS} items.")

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
    delivery_fee = calculate_delivery_fee(subtotal, delivery_window)
    total_amount = subtotal + delivery_fee
    total_items = sum(item["quantity"] for item in normalized_items)
    total_protein = round(sum(item["line_protein"] for item in normalized_items), 1)

    return {
        "items": normalized_items,
        "summary": {
            "subtotal": subtotal,
            "food_total": subtotal,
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
