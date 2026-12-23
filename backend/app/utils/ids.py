from datetime import datetime
from secrets import token_hex


def generate_public_order_id() -> str:
    date_prefix = datetime.utcnow().strftime("%Y%m%d")
    suffix = token_hex(3).upper()
    return f"NVP-{date_prefix}-{suffix}"
