"""Authoritative server-side price catalog.

Prices are resolved here from the same data files the storefront renders from,
so a cart item's price is never taken from the request body. Callers pass an
item id, size and toppers; this module decides what that costs.
"""

import json
import math
import os
import re
from functools import lru_cache
from pathlib import Path
from typing import Any


REPO_ROOT = Path(__file__).resolve().parents[3]

MENU_PATH = Path(os.getenv("NOVAPETS_MENU_PATH", REPO_ROOT / "NOVAPETS_MENU.json"))
MULTIPLIERS_PATH = Path(
    os.getenv("NOVAPETS_MULTIPLIERS_PATH", REPO_ROOT / "PROTEIN_PRICE_MULTIPLIERS.json")
)

# Custom-meal rates, mirroring calculatePrice() in src/utils/foodCalculations.js.
BASE_GRAM_RATE = 0.04  # rice and other bases: Rs 1 per 25g
VEG_GRAM_RATE = 0.04  # vegetables: Rs 1 per 25g
BUTTER_PRICE = 10
MAX_CUSTOM_PROTEINS = 4  # MakeYourMeal caps the picker at 4
MAX_CUSTOM_VEGETABLES = 10
INGREDIENT_NAME = re.compile(r"[a-z_]{1,40}")


class CatalogError(RuntimeError):
    """The catalog data files are missing or unusable."""


class PriceLookupError(ValueError):
    """A cart item could not be priced from the catalog."""


def js_round(amount: float) -> int:
    """Round half-up, matching JavaScript's Math.round.

    Python's round() is banker's rounding, which disagrees with the storefront
    on exact .5 values and would make the quoted and charged totals differ.
    """
    return math.floor(amount + 0.5)


def _load_json(path: Path, label: str) -> dict[str, Any]:
    try:
        with open(path, encoding="utf-8") as handle:
            return json.load(handle)
    except FileNotFoundError as error:
        raise CatalogError(f"{label} not found at {path}.") from error
    except (OSError, json.JSONDecodeError) as error:
        raise CatalogError(f"{label} at {path} could not be read.") from error


def _iter_menu_items(menu: dict[str, Any]):
    """Yield (category_id, item) for every item, flattening fish subgroups."""
    for category in menu.get("categories", []):
        category_id = category.get("id", "")
        for item in category.get("items", []):
            yield category_id, item
        for subgroup in category.get("subgroups", []):
            for item in subgroup.get("items", []):
                yield category_id, item


def _index_item(item: dict[str, Any], category_id: str) -> dict[str, Any]:
    """Normalize the three item shapes in the menu into one record.

    Most items carry `prices`/`protein_g` directly. Veggie bowls nest those
    under `veg_only` and offer an `add_chicken` upgrade priced per size.
    """
    veg_only = item.get("veg_only") or {}
    add_chicken = item.get("add_chicken") or {}

    return {
        "id": item.get("id", ""),
        "name": item.get("name", ""),
        "category_id": category_id,
        "prices": item.get("prices") or veg_only.get("prices") or {},
        "protein_g": item.get("protein_g") or veg_only.get("protein_g") or {},
        "add_chicken_prices": add_chicken.get("prices_add") or {},
        "add_chicken_protein_g": add_chicken.get("protein_g_total") or {},
    }


@lru_cache(maxsize=1)
def load_catalog() -> dict[str, Any]:
    menu = _load_json(MENU_PATH, "NOVAPETS_MENU.json")
    multipliers_file = _load_json(MULTIPLIERS_PATH, "PROTEIN_PRICE_MULTIPLIERS.json")

    items: dict[str, dict[str, Any]] = {}
    for category_id, raw_item in _iter_menu_items(menu):
        record = _index_item(raw_item, category_id)
        if record["id"]:
            items[record["id"]] = record

    if not items:
        raise CatalogError("NOVAPETS_MENU.json contains no priceable items.")

    toppers = menu.get("toppers") or {}
    egg = toppers.get("boiled_egg") or {}
    fruit = toppers.get("fruit_toppers") or {}

    base_rate = multipliers_file.get("base_rate")
    if not isinstance(base_rate, (int, float)) or base_rate <= 0:
        raise CatalogError("PROTEIN_PRICE_MULTIPLIERS.json is missing a usable base_rate.")

    return {
        "items": items,
        "sizes": set((menu.get("size_model") or {}).get("sizes", {}).keys()),
        "egg_enabled": bool(egg.get("enabled")),
        "egg_price": int(egg.get("price_per_egg", 0)),
        "egg_protein_g": float(egg.get("protein_per_egg_g", 0)),
        "egg_max_per_size": egg.get("max_per_size") or {},
        "fruit_enabled": bool(fruit.get("enabled")),
        "fruit_price": int(fruit.get("price_per_addon", 0)),
        "base_rate": float(base_rate),
        "multipliers": {
            key: float(value.get("multiplier", 1.0))
            for key, value in (multipliers_file.get("multipliers") or {}).items()
        },
    }


def price_menu_item(
    item_id: str,
    size: str,
    egg_count: int = 0,
    fruit_selected: bool = False,
    with_chicken: bool = False,
) -> dict[str, Any]:
    """Resolve the authoritative unit price and protein for a menu bowl."""
    catalog = load_catalog()

    record = catalog["items"].get(item_id)
    if record is None:
        raise PriceLookupError(f"'{item_id}' is not on the menu.")

    size_key = (size or "").upper()
    base_price = record["prices"].get(size_key)
    if base_price is None:
        available = ", ".join(sorted(record["prices"])) or "none"
        raise PriceLookupError(
            f"'{record['name']}' is not available in size {size_key or '(missing)'}. "
            f"Available: {available}."
        )

    name = record["name"]
    unit_price = int(base_price)
    unit_protein = float(record["protein_g"].get(size_key, 0))

    if with_chicken:
        add_price = record["add_chicken_prices"].get(size_key)
        if add_price is None:
            raise PriceLookupError(
                f"'{record['name']}' cannot be upgraded with chicken in size {size_key}."
            )
        name = f"{name} with chicken"
        unit_price += int(add_price)
        # add_chicken carries a total, not a delta, so it replaces the veg figure.
        unit_protein = float(record["add_chicken_protein_g"].get(size_key, unit_protein))

    if egg_count:
        if not catalog["egg_enabled"]:
            raise PriceLookupError("Egg toppers are not available.")
        max_eggs = int(catalog["egg_max_per_size"].get(size_key, 0))
        if egg_count > max_eggs:
            raise PriceLookupError(
                f"At most {max_eggs} egg(s) can be added to a {size_key} bowl."
            )
        unit_price += egg_count * catalog["egg_price"]
        unit_protein += egg_count * catalog["egg_protein_g"]

    if fruit_selected:
        if not catalog["fruit_enabled"]:
            raise PriceLookupError("Fruit toppers are not available.")
        unit_price += catalog["fruit_price"]

    return {
        "name": name,
        "size": size_key,
        "unit_price": unit_price,
        "unit_protein": round(unit_protein, 1),
    }


def price_custom_meal(selections: dict[str, Any]) -> tuple[int, dict[str, Any]]:
    """Price a build-your-own meal and return it with its checked ingredients.

    Ported from calculatePrice() in src/utils/foodCalculations.js; the two must
    agree or the quoted price and the charged price will diverge.
    """
    catalog = load_catalog()

    proteins = selections.get("proteins")
    if not isinstance(proteins, list):
        raise PriceLookupError("Custom meal is missing its protein selections.")
    if len(proteins) > MAX_CUSTOM_PROTEINS:
        raise PriceLookupError(
            f"A custom meal can include at most {MAX_CUSTOM_PROTEINS} proteins."
        )

    total = 0.0
    checked_proteins = []
    for protein in proteins:
        # The storefront skips entries with no type or zero grams; match it so a
        # meal is never charged for something the customer was not quoted for.
        checked = _read_ingredient(protein, "protein")
        if not checked:
            continue
        multiplier = catalog["multipliers"].get(checked["type"])
        if multiplier is None:
            raise PriceLookupError(f"'{checked['type']}' is not a protein we offer.")
        total += (checked["grams"] / 100) * catalog["base_rate"] * multiplier
        checked_proteins.append(checked)

    base = _read_ingredient(selections.get("base"), "base")
    if base:
        total += base["grams"] * BASE_GRAM_RATE

    vegetables = selections.get("vegetables") or []
    if not isinstance(vegetables, list) or len(vegetables) > MAX_CUSTOM_VEGETABLES:
        raise PriceLookupError("Custom meal has invalid vegetable selections.")
    checked_vegetables = [
        checked for checked in (_read_ingredient(veg, "vegetable") for veg in vegetables) if checked
    ]
    veg_grams = sum(veg["grams"] for veg in checked_vegetables)
    if veg_grams > 0:
        total += veg_grams * VEG_GRAM_RATE

    toppers = selections.get("toppers") or {}
    if not isinstance(toppers, dict):
        raise PriceLookupError("Custom meal has invalid toppers.")
    butter = toppers.get("butter") is True
    if butter:
        total += BUTTER_PRICE

    price = js_round(total)
    if price <= 0:
        raise PriceLookupError("Custom meal has no ingredients.")

    return price, {
        "proteins": checked_proteins,
        "base": base,
        "vegetables": checked_vegetables,
        "toppers": {
            "broth_ml": _positive_grams(toppers.get("broth_ml"), "broth"),
            "butter": butter,
        },
    }


def _read_ingredient(raw: Any, label: str) -> dict[str, Any] | None:
    """One {type, grams} selection, or None if it is blank."""
    if not raw:
        return None
    if not isinstance(raw, dict):
        raise PriceLookupError(f"Custom meal has an invalid {label} selection.")
    grams = _positive_grams(raw.get("grams"), label)
    kind = raw.get("type")
    if not grams:
        return None
    if not kind:
        # The storefront charges for base and vegetable weight, never for a nameless protein
        if label == "protein":
            return None
        raise PriceLookupError(f"Custom meal has a {label} with no name.")
    if not isinstance(kind, str) or not INGREDIENT_NAME.fullmatch(kind):
        raise PriceLookupError(f"Custom meal has an invalid {label} selection.")
    return {"type": kind, "grams": grams}


def _positive_grams(raw_grams: Any, label: str) -> float:
    if raw_grams in (None, "", False):
        return 0.0
    try:
        grams = float(raw_grams)
    except (TypeError, ValueError):
        raise PriceLookupError(f"Custom meal has an invalid {label} weight.") from None
    if not math.isfinite(grams):
        raise PriceLookupError(f"Custom meal has an invalid {label} weight.")
    if grams < 0:
        raise PriceLookupError(f"Custom meal has a negative {label} weight.")
    if grams > 5000:
        raise PriceLookupError(f"Custom meal {label} weight is unrealistically large.")
    return grams
