# NovaPets Backend

Prices orders and takes online payments for novapets.in.

## Includes
- Flask app factory
- Gunicorn entrypoint in `wsgi.py`
- Postgres-ready SQLAlchemy configuration
- Flask-Migrate wiring
- Health endpoint at `/api/health`
- Data models for customers, addresses, orders, order items, and payments
- Business rules for pricing, pincodes, opening hours and delivery fees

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

## API
- `GET /api/health`
- `POST /api/checkout/summary`: price a cart, saves nothing
- `GET /api/payments/config`: whether online payment is on
- `POST /api/orders/create`: save an order and open a Razorpay order for it
- `POST /api/payments/check`: ask Razorpay whether an order is paid
- `POST /api/payments/webhook`: notices from Razorpay

Errors are always JSON: `{"error": "..."}`.

## Online payment
The order form in `src/components/OrderModal.jsx` uses these through `src/utils/onlinePayment.js`.

1. The order is priced and saved here, then created at Razorpay. The price in the request is ignored, and the order is refused if the total differs from what the form showed or the kitchen is closed (orders are taken 8 AM to 8 PM).
2. The customer pays in Razorpay's window.
3. The order becomes `paid` when the browser check or the webhook confirms it, whichever comes first.

A payment that clears more than 15 minutes late is refunded by Razorpay, because the customer may have given up on the meal.

The Razorpay account is shared with other sites. Each payment carries `site: novapets.in` in its notes, and webhooks for other sites are ignored.

### Turning it on
1. In the Razorpay dashboard, create keys and put them in `backend/.env`. Never commit them.
2. Under Developers, Webhooks, add `https://novapets.in/api/payments/webhook` with the events `payment.captured`, `payment.failed`, `order.paid` and `refund.processed`. Put its secret in `RAZORPAY_WEBHOOK_SECRET`. Test and live mode each need their own webhook.
3. Restart the service: `sudo systemctl restart novapets-backend`.

With test keys, customers still see WhatsApp only. Open `https://novapets.in/?testpay=1` to try a payment in that browser tab.

## Tests
```bash
cd backend
python -m unittest
```
