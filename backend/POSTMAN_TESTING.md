# NovaPets Backend API Testing Guide

This document is for testing the currently implemented NovaPets backend APIs in Postman.

## Base URLs

Use one of these base URLs:

- Local server:
  - `http://127.0.0.1:8001/api`
- Live domain through Nginx:
  - `https://novapets.in/api`

## Common Postman Setup

- Method: use the method listed for each endpoint
- Header:
  - `Content-Type: application/json`
- Body:
  - Select `raw`
  - Select `JSON`

## Current Implemented Endpoints

1. `GET /health`
2. `POST /checkout/summary`
3. `POST /orders/create-draft`
4. `POST /orders/create`
5. `POST /payments/verify`

## Recommended Test Order

1. Test `GET /health`
2. Test `POST /checkout/summary`
3. Test `POST /orders/create-draft`
4. Test `POST /orders/create`
5. Test `POST /payments/verify`

## 1. Health Check

### Request

- Method: `GET`
- URL:
  - `{{baseUrl}}/health`

### Expected Success Response

Status: `200 OK`

```json
{
  "status": "ok",
  "service": "novapets-api"
}
```

## 2. Checkout Summary

This endpoint validates cart input and returns backend-calculated totals.

### Request

- Method: `POST`
- URL:
  - `{{baseUrl}}/checkout/summary`

### Sample Body: XS Bowl

```json
{
  "pincode": "110048",
  "deliveryTime": "lunch",
  "cartItems": [
    {
      "menuItem": true,
      "name": "Classic Chicken & Rice Bowl",
      "selectedSize": "XS",
      "displayWeight": "100g",
      "macros": {
        "protein": 16
      },
      "price": 55,
      "quantity": 1
    }
  ]
}
```

### Expected Success Checks

- Status: `200 OK`
- `summary.subtotal` should be `55`
- `summary.promo_discount` should be `0`
- `summary.has_promo_eligible_items` should be `false`
- `summary.delivery_fee` should be `60`
- `summary.total_amount` should be `115`
- `delivery.window` should be `11am-1pm`

### Sample Body: Promo-Eligible Bowl

```json
{
  "pincode": "122001",
  "deliveryTime": "dinner",
  "cartItems": [
    {
      "menuItem": true,
      "name": "Chicken & Pumpkin Comfort Bowl",
      "selectedSize": "M",
      "displayWeight": "300g",
      "macros": {
        "protein": 32
      },
      "price": 120,
      "quantity": 2
    }
  ]
}
```

### Expected Success Checks

- Status: `200 OK`
- `summary.subtotal` should be `240`
- `summary.promo_percent` should be `30`
- `summary.promo_discount` should be `72`
- `summary.food_total` should be `168`
- `summary.delivery_fee` should be `40`
- `summary.total_amount` should be `208`

### Sample Failure Cases

#### Invalid pincode

```json
{
  "pincode": "999999",
  "deliveryTime": "lunch",
  "cartItems": [
    {
      "menuItem": true,
      "name": "Classic Chicken & Rice Bowl",
      "selectedSize": "XS",
      "price": 55,
      "quantity": 1
    }
  ]
}
```

Expected:

- Status: `400 Bad Request`
- Error should mention Delhi-only delivery

#### Empty cart

```json
{
  "pincode": "110048",
  "deliveryTime": "lunch",
  "cartItems": []
}
```

Expected:

- Status: `400 Bad Request`
- Error: `Cart must contain at least one item.`

## 3. Create Draft Order

This endpoint saves customer, address, order, and order items without creating a Razorpay payment order.

### Request

- Method: `POST`
- URL:
  - `{{baseUrl}}/orders/create-draft`

### Sample Body

```json
{
  "customer": {
    "name": "Aarav Sharma",
    "phone": "9999999999",
    "address": "GK-2, New Delhi",
    "pincode": "110048"
  },
  "deliveryTime": "lunch",
  "cartItems": [
    {
      "menuItem": true,
      "name": "Classic Chicken & Rice Bowl",
      "selectedSize": "XS",
      "displayWeight": "100g",
      "macros": {
        "protein": 16
      },
      "price": 55,
      "quantity": 1
    }
  ]
}
```

### Expected Success Checks

- Status: `201 Created`
- Response includes:
  - `customer`
  - `address`
  - `order`
  - `summary`
  - `delivery`
- `order.status` should be `payment_pending`
- `order.payment_status` should be `pending`
- `summary.total_amount` should match backend calculation
- `order.public_order_id` should look like `NVP-YYYYMMDD-XXXXXX`

### Sample Failure Cases

#### Missing name

```json
{
  "customer": {
    "name": "",
    "phone": "9999999999",
    "address": "GK-2, New Delhi",
    "pincode": "110048"
  },
  "deliveryTime": "lunch",
  "cartItems": [
    {
      "menuItem": true,
      "name": "Classic Chicken & Rice Bowl",
      "selectedSize": "XS",
      "price": 55,
      "quantity": 1
    }
  ]
}
```

Expected:

- Status: `400 Bad Request`
- Error: `Please enter your name.`

#### Invalid phone

Use a phone number shorter than 10 digits.

Expected:

- Status: `400 Bad Request`
- Error: `Please enter a valid 10-digit phone number.`

## 4. Create Payment Order

This endpoint is intended to create a Razorpay-backed order and a pending payment record.

### Request

- Method: `POST`
- URL:
  - `{{baseUrl}}/orders/create`

### Sample Body

Use the same body as `POST /orders/create-draft`.

### Current Expected Result

At the moment, if Razorpay keys are not configured in `backend/.env`, this endpoint should fail gracefully.

Expected:

- Status: `503 Service Unavailable`
- Response:

```json
{
  "error": "Razorpay is not configured on the server."
}
```

### Expected Success Result Once Razorpay Is Configured

- Status: `201 Created`
- Response should include:
  - `customer`
  - `address`
  - `order`
  - `summary`
  - `delivery`
  - `payment`
- `payment` should include:
  - `provider`
  - `key_id`
  - `razorpay_order_id`
  - `amount`
  - `currency`

## 5. Verify Payment

This endpoint verifies the Razorpay signature and marks order/payment as paid.

### Request

- Method: `POST`
- URL:
  - `{{baseUrl}}/payments/verify`

### Sample Body

```json
{
  "orderId": 1,
  "razorpay_order_id": "order_xxxxx",
  "razorpay_payment_id": "pay_xxxxx",
  "razorpay_signature": "generated_signature_here"
}
```

### Validation Rules

- `orderId` is required
- `razorpay_order_id` is required
- `razorpay_payment_id` is required
- `razorpay_signature` is required

### Expected Success Result

This will only succeed when:

- the order exists
- the payment row exists
- the Razorpay signature is valid
- Razorpay keys are configured on the server

Expected success response shape:

```json
{
  "order": {
    "id": 1,
    "public_order_id": "NVP-20260322-XXXXXX",
    "status": "paid",
    "payment_status": "paid",
    "delivery_slot": "lunch",
    "delivery_window": "11am-1pm",
    "total_amount": 115
  },
  "payment": {
    "id": 1,
    "status": "paid",
    "razorpay_order_id": "order_xxxxx",
    "razorpay_payment_id": "pay_xxxxx",
    "amount": 115
  }
}
```

### Expected Failure Cases

#### Missing fields

```json
{
  "orderId": 1
}
```

Expected:

- Status: `400 Bad Request`
- Error: `Incomplete Razorpay payment details.`

#### Order not found

```json
{
  "orderId": 999999,
  "razorpay_order_id": "order_xxxxx",
  "razorpay_payment_id": "pay_xxxxx",
  "razorpay_signature": "generated_signature_here"
}
```

Expected:

- Status: `400 Bad Request`
- Error: `Order not found.`

#### Payment config missing

Expected:

- Status: `503 Service Unavailable`
- Error should indicate Razorpay is not configured

## Suggested Postman Environment Variables

Create a Postman environment with:

```json
{
  "baseUrl": "http://127.0.0.1:8001/api"
}
```

Or for live:

```json
{
  "baseUrl": "https://novapets.in/api"
}
```

## Notes

- Backend promo is currently `30%`
- Promo does not apply to `XS` bowls
- Delhi-only pincode validation is enforced on the backend
- South Delhi delivery:
  - free above `₹100`
  - otherwise `₹60`
- Non-South-Delhi delivery:
  - free at `₹500+`
  - `₹60` below `₹200`
  - `₹40` between `₹200` and `₹499`
- Use `create-draft` for safe DB testing before live Razorpay testing
