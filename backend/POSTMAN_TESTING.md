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
3. `GET /payments/config`
4. `POST /orders/create`
5. `POST /payments/check`
6. `POST /payments/webhook`

## Recommended Test Order

1. Test `GET /health`
2. Test `POST /checkout/summary`
3. Run `python -m unittest` for orders and payments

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
  "cartItems": [
    {
      "menuItem": true,
      "itemId": "chicken_classic_rice",
      "size": "XS",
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
- `summary.delivery_fee` should be `60`
- `summary.total_amount` should be `115`
- `delivery.window` should be `11am-1pm`

### Sample Failure Cases

#### Invalid pincode

```json
{
  "pincode": "999999",
  "cartItems": [
    {
      "menuItem": true,
      "itemId": "chicken_classic_rice",
      "size": "XS",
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
  "cartItems": []
}
```

Expected:

- Status: `400 Bad Request`
- Error: `Cart must contain at least one item.`

## 3. Online payment

See "Online payment" in `README.md`. Orders are refused unless `expectedTotal` matches what the server works out, so `python -m unittest` is the easier way to test them.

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

- Delhi-only pincode validation is enforced on the backend
- South Delhi delivery:
  - free above `₹100`
  - otherwise `₹60`
- Non-South-Delhi delivery:
  - free at `₹500+`
  - `₹60` below `₹200`
  - `₹40` between `₹200` and `₹499`
