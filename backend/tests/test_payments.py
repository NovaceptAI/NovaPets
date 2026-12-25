"""Run from backend/ with: python -m unittest

Uses a throwaway in-memory database and a stand-in for Razorpay. Set
TEST_DATABASE_URL to use an empty Postgres database instead.
"""

import hashlib
import hmac
import json
import os
import unittest
from datetime import datetime, timezone
from unittest.mock import patch

import razorpay
import requests

from app import create_app
from app.config import Config
from app.extensions import db
from app.models import Customer, Order, Payment
from app.services import order_creation, razorpay_client
from app.services.order_rules import DELHI_TIME, is_open


KEY_SECRET = "key-secret"
WEBHOOK_SECRET = "webhook-secret"


class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = os.getenv("TEST_DATABASE_URL", "sqlite://")
    RAZORPAY_KEY_ID = "rzp_live_example"
    RAZORPAY_KEY_SECRET = KEY_SECRET
    RAZORPAY_WEBHOOK_SECRET = WEBHOOK_SECRET


class FakeRazorpay:
    """Stands in for razorpay.Client and remembers what it was asked."""

    def __init__(self):
        self.order = self
        self.created = []
        self.attempts = []
        self.error = None

    def create(self, data, timeout):
        assert timeout, "every Razorpay call needs a timeout"
        if self.error:
            raise self.error
        self.created.append(data)
        return {"id": f"order_{len(self.created)}", "amount": data["amount"], "currency": "INR"}

    def payments(self, order_id, timeout):
        assert timeout, "every Razorpay call needs a timeout"
        if self.error:
            raise self.error
        return {"items": self.attempts}


def bowl(**changes):
    return {"menuItem": True, "itemId": "chicken_classic_rice", "size": "S", "quantity": 1, **changes}


def custom(**selections):
    return {"selections": {"proteins": [{"type": "chicken_leg", "grams": 200}], **selections}}


class PaymentTests(unittest.TestCase):
    def setUp(self):
        self.app = create_app(TestConfig)
        self.app.logger.disabled = True
        self.context = self.app.app_context()
        self.context.push()
        db.drop_all()
        db.create_all()
        self.http = self.app.test_client()
        self.razorpay = FakeRazorpay()
        patcher = patch.object(razorpay_client, "_get_client", lambda: self.razorpay)
        patcher.start()
        self.addCleanup(patcher.stop)
        self.kitchen_open = True
        clock = patch.object(order_creation, "is_open", lambda: self.kitchen_open)
        clock.start()
        self.addCleanup(clock.stop)

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        db.engine.dispose()
        self.context.pop()

    def order(self, total=135, **changes):
        body = {
            "customer": {
                "name": "Asha",
                "phone": "9876543210",
                "address": "1 Test Street",
                "pincode": "110024",
            },
            "expectedTotal": total,
            "cartItems": [bowl()],
        }
        body["customer"].update(changes.pop("customer", {}))
        body.update(changes)
        return self.http.post("/api/orders/create", json=body)

    def paid(self, **changes):
        return {
            "id": "pay_1",
            "order_id": "order_1",
            "status": "captured",
            "amount": 13500,
            "currency": "INR",
            "amount_refunded": 0,
            **changes,
        }

    def webhook(self, event, entity, secret=WEBHOOK_SECRET):
        body = json.dumps({"event": event, "payload": {"payment": {"entity": entity}}}).encode()
        signature = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()
        return self.http.post(
            "/api/payments/webhook", data=body, headers={"X-Razorpay-Signature": signature}
        )

    def check(self, **changes):
        return self.http.post("/api/payments/check", json={"razorpay_order_id": "order_1", **changes})

    def statuses(self):
        db.session.expire_all()
        order = Order.query.one()
        return order.status, order.payment_status, order.payments[0].status

    # Creating an order

    def test_order_is_saved_and_sent_to_razorpay(self):
        reply = self.order()
        self.assertEqual(reply.status_code, 201, reply.json)
        self.assertEqual(reply.json["payment"]["amount"], 13500)
        self.assertEqual(reply.json["payment"]["key_id"], "rzp_live_example")
        sent = self.razorpay.created[0]
        order = Order.query.one()
        self.assertEqual(sent["receipt"], order.public_order_id)
        self.assertEqual(sent["notes"]["site"], "novapets.in")
        self.assertEqual(sent["notes"]["items"], "1 x Classic Chicken & Rice Bowl S")
        self.assertEqual(sent["payment"]["capture"], "automatic")
        self.assertEqual(self.statuses(), ("payment_pending", "pending", "pending"))
        self.assertEqual(sent["notes"]["delivery"], "Within 2 hours of payment")

    def test_price_in_the_request_is_ignored(self):
        self.assertEqual(self.order(cartItems=[bowl(price=1)]).json["payment"]["amount"], 13500)

    def test_a_changed_total_is_refused(self):
        self.assertEqual(self.order(total=100).status_code, 409)
        self.assertEqual(Order.query.count(), 0)

    def test_outside_delhi_is_refused(self):
        self.assertEqual(self.order(customer={"pincode": "201301"}).status_code, 400)

    def test_an_order_cannot_rename_another_customer(self):
        self.order()
        self.assertEqual(self.order(customer={"name": "Someone else"}).status_code, 201)
        self.assertEqual(Customer.query.one().name, "Asha")
        self.assertEqual(
            [order.address.label for order in Order.query.order_by(Order.id)], ["Asha", "Someone else"]
        )

    def test_phone_numbers(self):
        for phone in ("+91 98765 43210", "09876543210", "9876543210"):
            self.assertEqual(self.order(customer={"phone": phone}).status_code, 201, phone)
        for phone in ("", "12345", "1234567890", None):
            self.assertEqual(self.order(customer={"phone": phone}).status_code, 400, phone)
        self.assertEqual(Customer.query.count(), 1)

    def test_razorpay_problems_give_a_clear_error(self):
        for error in (requests.Timeout(), razorpay.errors.ServerError("x"), razorpay.errors.BadRequestError("x")):
            self.razorpay.error = error
            reply = self.order()
            self.assertEqual(reply.status_code, 502)
            self.assertIn("payment service", reply.json["error"])
        self.assertEqual({order.status for order in Order.query}, {"payment_failed"})
        self.assertEqual(Payment.query.count(), 0)

    # Custom meals

    def test_custom_meals(self):
        # 200g at Rs 40 x 1.15 is 92, plus the Rs 60 delivery fee
        self.assertEqual(self.order(total=152, cartItems=[custom()]).status_code, 201)
        refused = [
            custom(proteins=[{"type": "Salmon", "grams": 200}]),
            custom(proteins=[]),
            custom(proteins=[{"type": "chicken_leg", "grams": 0}]),
            custom(proteins=[{"type": ["x"], "grams": 100}]),
            custom(proteins=[{"type": "chicken_leg", "grams": "nan"}]),
            custom(base="rice"),
            custom(vegetables=["carrot"]),
            custom(toppers=[1]),
        ]
        for item in refused:
            reply = self.http.post(
                "/api/checkout/summary",
                json={"cartItems": [item], "pincode": "110024"},
            )
            self.assertEqual(reply.status_code, 400, item)

    def test_added_chicken_is_named(self):
        reply = self.http.post(
            "/api/checkout/summary",
            json={
                "cartItems": [bowl(itemId=self._veggie_bowl(), withChicken=True)],
                "pincode": "110024",
            },
        )
        self.assertTrue(reply.json["items"][0]["display_name"].endswith(" with chicken"))

    def _veggie_bowl(self):
        from app.services.catalog import load_catalog

        return next(i["id"] for i in load_catalog()["items"].values() if i["add_chicken_prices"])

    def test_malformed_requests_are_never_a_crash(self):
        for path in ("/api/orders/create", "/api/checkout/summary", "/api/payments/check"):
            for body in (b"", b"[]", b"nope", b'"text"', b"{}", b'{"customer": "x", "cartItems": "x"}'):
                reply = self.http.post(path, data=body, content_type="application/json")
                self.assertEqual(reply.status_code, 400, (path, body))
                self.assertIn("error", reply.json)
        for changes in (
            {"cartItems": [None]},
            {"cartItems": [bowl(toppers=[1])]},
            {"cartItems": [bowl(toppers={"eggs": 1e999})]},
            {"cartItems": [bowl(size={"a": 1})]},
            {"customer": {"name": ["x"]}},
            {"customer": {"name": "x" * 300}},
            {"customer": {"pincode": {"a": 1}}},
        ):
            self.assertEqual(self.order(**changes).status_code, 400, changes)
        self.assertEqual(self.order(customer={"name": "A\x00sha"}).status_code, 201)
        self.assertEqual(self.http.post("/api/orders/create", data=b"x" * 200_000).status_code, 400)
        self.assertEqual(self.http.get("/api/nothing").json["error"][:3], "The")

    # Confirming a payment

    def test_browser_confirms_a_payment(self):
        self.order()
        self.razorpay.attempts = [self.paid()]
        signature = hmac.new(KEY_SECRET.encode(), b"order_1|pay_1", hashlib.sha256).hexdigest()
        reply = self.check(razorpay_payment_id="pay_1", razorpay_signature=signature)
        self.assertTrue(reply.json["paid"])
        self.assertEqual(self.statuses(), ("paid", "paid", "paid"))

    def test_a_forged_payment_is_refused(self):
        self.order()
        for signature in ("0" * 64, "\u20b9", 5):
            reply = self.check(razorpay_payment_id="pay_1", razorpay_signature=signature)
            self.assertEqual(reply.status_code, 400)
        self.assertEqual(self.statuses(), ("payment_pending", "pending", "pending"))

    def test_closed_checkout(self):
        self.order()
        self.assertEqual(self.check().json["paid"], False)
        self.razorpay.attempts = [self.paid(status="created")]
        self.assertFalse(self.check().json["in_progress"])
        self.razorpay.attempts = [self.paid(status="authorized")]
        self.assertEqual(self.check().json, {**self.check().json, "paid": False, "in_progress": True})
        self.razorpay.attempts = [self.paid(id="pay_0", status="failed"), self.paid()]
        self.assertTrue(self.check().json["paid"])

    def test_wrong_amount_is_not_paid(self):
        self.order()
        self.razorpay.attempts = [self.paid(amount=100)]
        self.assertFalse(self.check().json["paid"])
        self.webhook("payment.captured", self.paid(amount=100))
        self.assertEqual(self.statuses()[0], "payment_pending")

    # Webhook

    def test_webhook_alone_marks_an_order_paid(self):
        self.order()
        self.assertEqual(self.webhook("payment.captured", self.paid()).status_code, 200)
        self.assertEqual(self.webhook("order.paid", self.paid()).status_code, 200)
        self.assertEqual(self.statuses(), ("paid", "paid", "paid"))

    def test_webhook_needs_the_right_secret(self):
        self.order()
        self.assertEqual(self.webhook("payment.captured", self.paid(), secret="wrong").status_code, 400)
        self.assertEqual(self.http.post("/api/payments/webhook", data=b"{}").status_code, 400)
        self.assertEqual(self.statuses()[0], "payment_pending")

    def test_payments_for_other_sites_are_accepted_and_ignored(self):
        self.order()
        reply = self.webhook("payment.captured", self.paid(order_id="order_of_another_site"))
        self.assertEqual((reply.status_code, reply.json["result"]), (200, "not ours"))
        self.assertEqual(self.webhook("payment.captured", {}).status_code, 200)
        self.assertEqual(self.webhook("settlement.processed", {}).json["result"], "ignored")

    def test_failed_then_paid(self):
        self.order()
        self.webhook("payment.failed", self.paid(id="pay_0", status="failed"))
        self.assertEqual(self.statuses(), ("payment_failed", "failed", "failed"))
        self.webhook("payment.captured", self.paid())
        self.webhook("payment.failed", self.paid(id="pay_0", status="failed"))
        self.assertEqual(self.statuses(), ("paid", "paid", "paid"))

    def test_refunds_in_any_order(self):
        self.order()
        self.webhook("payment.captured", self.paid())
        self.webhook("refund.processed", self.paid(amount_refunded=5000))
        self.assertEqual(self.statuses(), ("paid", "partly_refunded", "partly_refunded"))
        self.webhook("refund.processed", self.paid(status="refunded", amount_refunded=13500))
        self.webhook("payment.captured", self.paid())
        self.assertEqual(self.statuses(), ("refunded", "refunded", "refunded"))

    def test_a_second_payment_does_not_replace_the_first(self):
        self.order()
        self.webhook("payment.captured", self.paid())
        self.webhook("refund.processed", self.paid(id="pay_2", status="refunded", amount_refunded=13500))
        self.assertEqual(self.statuses()[0], "paid")
        self.assertEqual(Payment.query.one().razorpay_payment_id, "pay_1")

    # Turning payments on

    def test_when_online_payment_is_offered(self):
        def config(**changes):
            self.app.config.update(changes)
            return self.http.get("/api/payments/config").json

        self.assertEqual(config()["enabled"], True)
        self.assertEqual(config(RAZORPAY_WEBHOOK_SECRET="")["enabled"], False)
        self.assertEqual(self.order().status_code, 503)
        testing = config(RAZORPAY_KEY_ID="rzp_test_example")
        self.assertEqual((testing["enabled"], testing["test_mode"]), (True, True))
        self.assertEqual(self.order().status_code, 503)
        self.assertEqual(self.order(testMode=True).status_code, 201)
        self.assertEqual(Order.query.one().source, "web-test")
        self.assertEqual(config(RAZORPAY_KEY_ID="")["enabled"], False)

    def test_opening_hours_follow_delhi_time(self):
        def at(hour, minute=0):
            return is_open(datetime(2026, 12, 31, hour, minute, tzinfo=DELHI_TIME))

        self.assertEqual([at(7, 59), at(8), at(19, 59), at(20)], [False, True, True, False])
        self.assertTrue(is_open(datetime(2026, 12, 31, 2, 30, tzinfo=timezone.utc)))

    def test_closed_kitchen_takes_no_money(self):
        self.kitchen_open = False
        reply = self.order()
        self.assertEqual(reply.status_code, 400)
        self.assertIn("8 AM to 8 PM", reply.json["error"])
        self.assertEqual(Order.query.count(), 0)
        self.app.config["RAZORPAY_KEY_ID"] = "rzp_test_example"
        self.assertEqual(self.order(testMode=True).status_code, 201)

    def test_two_hours_run_from_the_payment(self):
        self.order()
        paid_at = datetime(2026, 12, 31, 19, 55, tzinfo=DELHI_TIME)
        self.webhook("payment.captured", self.paid(created_at=int(paid_at.timestamp())))
        self.assertEqual(self.check().json["delivery_window"], "Thu 31 Dec 2026, by 9:55 PM")
        self.webhook("refund.processed", self.paid(amount_refunded=100, created_at=1))
        self.assertEqual(self.check().json["delivery_window"], "Thu 31 Dec 2026, by 9:55 PM")


if __name__ == "__main__":
    unittest.main()
