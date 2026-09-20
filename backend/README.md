# NovaPets Backend

Phase 1 backend foundation for the Razorpay payment flow.

## Includes
- Flask app factory
- Gunicorn entrypoint in `wsgi.py`
- Postgres-ready SQLAlchemy configuration
- Flask-Migrate wiring
- Health endpoint at `/api/health`
- Phase 2 data models for customers, addresses, orders, order items, and payments
- Phase 3 backend business rules for cart normalization, promo logic, pincode validation, delivery fee calculation, and checkout summary validation

## Quick start
1. Create a virtual environment.
2. Install dependencies:

```bash
pip install -r backend/requirements.txt
```

3. Copy env example and fill real values:

```bash
cp backend/.env.example backend/.env
```

4. Run locally:

```bash
gunicorn --chdir backend wsgi:app --reload
```

5. Initialize database tables for local development:

```bash
cd backend
flask --app wsgi:app init-db
```

## Useful API endpoints so far
- `GET /api/health`
- `POST /api/checkout/summary`
- `POST /api/orders/create`
- `POST /api/orders/create-draft`
- `POST /api/payments/verify`

Example validation payload:

```json
{
  "cartItems": [
    {
      "displayName": "Classic Chicken & Rice Bowl",
      "menuItem": true,
      "size": "XS",
      "price": 55,
      "quantity": 1,
      "macros": {
        "protein_g": 18
      }
    }
  ],
  "pincode": "110016",
  "deliveryTime": "lunch"
}
```

Example create-order payload:

```json
{
  "customer": {
    "name": "Aarav Sharma",
    "phone": "9876543210",
    "address": "House 12, Green Park, New Delhi",
    "pincode": "110016"
  },
  "deliveryTime": "lunch",
  "cartItems": [
    {
      "displayName": "Classic Chicken & Rice Bowl",
      "menuItem": true,
      "size": "XS",
      "price": 55,
      "quantity": 1,
      "macros": {
        "protein_g": 18
      }
    }
  ]
}
```

Notes:
- `POST /api/orders/create` now creates a Razorpay order and a pending payment record.
- If Razorpay keys are not configured in `backend/.env`, it returns a `503` configuration error.
- `POST /api/orders/create-draft` keeps the earlier non-payment draft flow available for development/debugging.

## Notes
- Rotate the previously shared Razorpay secret before using production credentials.
- Nginx should proxy `/api` to the Gunicorn service in the next phase.
