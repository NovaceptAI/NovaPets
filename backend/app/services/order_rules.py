import math
import re
from datetime import datetime, timedelta, timezone
from typing import Any

from ..constants.delivery import CLOSE_HOUR, DELHI_PINCODES, OPEN_HOUR, SOUTH_DELHI_PINCODES
from .catalog import PriceLookupError, price_custom_meal, price_menu_item


class OrderValidationError(ValueError):
    pass


class OrderChangedError(ValueError):
    """The price is no longer what the customer was shown."""


DELHI_TIME = timezone(timedelta(hours=5, minutes=30))


MAX_ITEM_QUANTITY = 50
MAX_CART_ITEMS = 50


def normalize_quantity(raw_quantity: Any) -> int:
    try:
        quantity = int(raw_quantity)
    except (TypeError, ValueError, OverflowError):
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
    if not math.isfinite(protein):
        return 0.0
    return round(min(max(0.0, protein), 5000.0), 1)


def _read_egg_count(raw_eggs: Any) -> int:
    try:
        eggs = int(raw_eggs or 0)
    except (TypeError, ValueError, OverflowError):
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
        if not isinstance(toppers, dict):
            raise OrderValidationError(f"{position} has invalid toppers.")
        egg_count = _read_egg_count(toppers.get("eggs"))
        fruit_selected = bool(toppers.get("fruit"))
        with_chicken = bool(item.get("withChicken"))
        try:
            priced = price_menu_item(
                item_id=item_id,
                size=_read_size(item),
                egg_count=egg_count,
                fruit_selected=fruit_selected,
                with_chicken=with_chicken,
            )
        except PriceLookupError as error:
            raise OrderValidationError(f"{position}: {error}") from error

        display_name = priced["name"]
        size = priced["size"]
        unit_price = priced["unit_price"]
        unit_protein = priced["unit_protein"]
        details = {
            "itemId": item_id,
            "size": size,
            "toppers": {"eggs": egg_count, "fruit": fruit_selected},
            "withChicken": with_chicken,
        }
    else:
        item_type = "custom_meal"
        selections = item.get("selections")
        if not isinstance(selections, dict):
            raise OrderValidationError(f"{position} is missing its custom meal selections.")

        try:
            unit_price, details = price_custom_meal(selections)
        except PriceLookupError as error:
            raise OrderValidationError(f"{position}: {error}") from error

        display_name = "Custom meal"
        size = ""
        # Custom-meal macros are still computed by the storefront; only the
        # price is authoritative here.
        macros = item.get("macros")
        if not isinstance(macros, dict):
            macros = {}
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
        "details": details,
    }


def normalize_cart_items(cart_items: list[dict[str, Any]]) -> list[dict[str, Any]]:
    if not isinstance(cart_items, list) or not cart_items:
        raise OrderValidationError("Cart must contain at least one item.")
    if len(cart_items) > MAX_CART_ITEMS:
        raise OrderValidationError(f"A cart can hold at most {MAX_CART_ITEMS} items.")

    return [normalize_cart_item(item, index) for index, item in enumerate(cart_items)]


def is_south_delhi(pincode: Any) -> bool:
    """Which delivery fee applies. Refuses pincodes we don't deliver to."""
    text = str(pincode)
    if not re.fullmatch(r"[0-9]{6}", text):
        raise OrderValidationError("Please enter a valid 6-digit pincode.")
    if int(text) not in DELHI_PINCODES:
        raise OrderValidationError(
            "Sorry, we currently deliver only within Delhi. Please enter a valid Delhi pincode."
        )
    return int(text) in SOUTH_DELHI_PINCODES


def is_open(now: datetime | None = None) -> bool:
    now = (now or datetime.now(DELHI_TIME)).astimezone(DELHI_TIME)
    return OPEN_HOUR <= now.hour < CLOSE_HOUR


def calculate_delivery_fee(subtotal: int, south_delhi: bool) -> int:
    if south_delhi:
        return 0 if subtotal >= 100 else 60

    if subtotal >= 500:
        return 0
    if subtotal < 200:
        return 60
    return 40


def summarize_cart(cart_items: Any, pincode: Any) -> dict[str, Any]:
    items = normalize_cart_items(cart_items)
    south_delhi = is_south_delhi(pincode)

    subtotal = sum(item["line_total"] for item in items)
    delivery_fee = calculate_delivery_fee(subtotal, south_delhi)

    return {
        "items": items,
        "summary": {
            "subtotal": subtotal,
            "food_total": subtotal,
            "delivery_fee": delivery_fee,
            "total_amount": subtotal + delivery_fee,
            "total_items": sum(item["quantity"] for item in items),
            "total_protein": round(sum(item["line_protein"] for item in items), 1),
        },
        "delivery": {"pincode": str(pincode), "is_south_delhi": south_delhi},
    }
