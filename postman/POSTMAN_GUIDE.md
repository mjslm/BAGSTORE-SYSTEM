# Carry & Co. | Postman API Reference

**REST API v1 · Local (VS Code) and Render**

Verified against `main@2b844b5` (PR #12) · November 30, 2026

A copy-and-paste reference for the Carry & Co. store API. Every request lists its full URL for both environments, HTTP method, authorization, and expected status.

| API operations | Postman collection | Automated tests |
| ---: | ---: | ---: |
| 41 | 53 requests | 18 tests |

[Import collection](collection.json) · [Environment template](environment.example.json) · [OpenAPI specification](../backend/openapi.yaml) · [Test plan](../docs/test-plan.md)

## Contents

1. [Setup](#1-setup)
2. [Authentication](#2-authentication)
3. [Public catalog and filters](#3-public-catalog-and-filters)
4. [Product CRUD](#4-product-crud)
5. [Categories and coupons](#5-categories-and-coupons)
6. [Cart, checkout and orders](#6-cart-checkout-and-orders)
7. [AI tools](#7-ai-tools)
8. [Admin, activity and notifications](#8-admin-activity-and-notifications)
9. [Response codes and troubleshooting](#9-response-codes-and-troubleshooting)
10. [Presentation checklist](#10-presentation-checklist)
11. [Verification](#11-verification)

> **Use this guide:** Choose a URL from either the Local or Render column. Use the indicated HTTP method and token. Copy the corresponding JSON body when required. Keep the same environment throughout a transaction.

## 1. Setup

| Service | Local (VS Code) | Deployed |
| --- | --- | --- |
| Storefront | http://localhost:5173/ | https://carry-and-co.vercel.app/ |
| API base | http://localhost:4000/api/v1 | https://carry-and-co-api.onrender.com/api/v1 |
| Health | http://localhost:4000/api/v1/health | https://carry-and-co-api.onrender.com/api/v1/health |
| Swagger | http://localhost:4000/api-docs | https://carry-and-co-api.onrender.com/api-docs |

### Start the local application

Requires Node.js 22.12 or newer. In VS Code, open the project root, then open separate integrated terminals in `backend/` and `frontend/`.

**Backend**

```powershell
Test-Path .env
npm.cmd ci
npm.cmd run dev
```

`Test-Path .env` must return True. Restore your private configuration from the backup if necessary. Wait for **Carry & Co. API listening on port 4000**.

**Frontend**

```powershell
npm.cmd ci
npm.cmd run dev
```

Skip `npm.cmd ci` when dependencies are already installed and the lockfile is unchanged. Keep both terminals running.

> **Database safety:** Localhost can still use the same Supabase database as Render. Run the full collection and state-changing demos on a disposable seeded database. Never reset the existing store, modify real records for testing, or share your private `.env`.

### Configure Postman

1. Import [collection.json](collection.json) and [environment.example.json](environment.example.json).
2. Select **Carry & Co. Local Sandbox**; duplicate it for Render if desired.
3. Fill the following environment values privately.

| Variable | Value |
| --- | --- |
| `baseUrl` | Local or Render API base from the table above (for imported requests) |
| `customerEmail` | `jamie@carry.test` (seeded customer, if present) |
| `customerPassword` | Password used when the customer was seeded |
| `adminEmail` | `admin@carry.test` (seeded admin, if present) |
| `adminPassword` | Password used when the admin was seeded |
| `customerToken` / `adminToken` | Saved by the imported login requests |
| `sandboxConfigured` / `aiConfigured` | Set to match the provider configuration being tested |

The last two flags affect expected test results; they do not configure the providers. Passwords, tokens and provider keys must stay private. Manual requests can use the full URLs directly.

4. Send the customer and administrator login requests, or manually save each returned `data.token` to its matching token variable.
5. For a JSON body, use **Body → raw → JSON** (`Content-Type: application/json`). GET, product DELETE, verify/cancel/restore, Inventory Advisor and mark-as-read need no body.
6. Send the health request first; verify HTTP 200 and `data.status: "ok"`.

### Authorization

| Label | Postman Authorization tab |
| --- | --- |
| Public | No Auth |
| Customer | Bearer Token → `{{customerToken}}` |
| Admin | Bearer Token → `{{adminToken}}` |
| Signed-in | Bearer Token for the account whose data you want |
| Owner/Admin | Order owner's customer token or authorized admin token, where supported |
| Maya | Provider-signed webhook; not a normal bearer-token request |

Tokens expire after one hour. Use the token value alone in the Bearer Token field, or the complete header `Authorization: Bearer {{adminToken}}` (or customer token) in the Headers tab.

## 2. Authentication

| Request | Local URL | Render URL | Access · Expected status |
| --- | --- | --- | --- |
| **GET** — Health | `http://localhost:4000/api/v1/health` | `https://carry-and-co-api.onrender.com/api/v1/health` | Public · 200 |
| **POST** — Register customer | `http://localhost:4000/api/v1/auth/register` | `https://carry-and-co-api.onrender.com/api/v1/auth/register` | Public · 201 |
| **POST** — Login | `http://localhost:4000/api/v1/auth/login` | `https://carry-and-co-api.onrender.com/api/v1/auth/login` | Public · 200 |
| **GET** — Current account | `http://localhost:4000/api/v1/auth/me` | `https://carry-and-co-api.onrender.com/api/v1/auth/me` | Signed-in · 200 |

### Register customer — JSON body

Postman's `{{$timestamp}}` inserts a timestamp to make the test email unique. The password below is a placeholder, not a live account password.

```json
{
  "name": "Presentation Customer",
  "email": "presentation-{{$timestamp}}@example.com",
  "password": "<USE_A_PRIVATE_DEMO_PASSWORD>"
}
```

Replace the password placeholder with a private test password of at least eight characters (at most 72 bytes). Sign in with the created email and password afterward if using that account.

### Login as admin — JSON body

```json
{
  "email": "{{adminEmail}}",
  "password": "{{adminPassword}}"
}
```

### Login as customer — JSON body

```json
{
  "email": "{{customerEmail}}",
  "password": "{{customerPassword}}"
}
```

Check the returned `data.user.role` and `data.token`. The admin and customer use the same login endpoint; their permissions are different.

## 3. Public catalog and filters

No request body or authentication is required.

| Request | Local URL | Render URL | Access · Expected status |
| --- | --- | --- | --- |
| **GET** — Browse categories | `http://localhost:4000/api/v1/categories` | `https://carry-and-co-api.onrender.com/api/v1/categories` | Public · 200 |
| **GET** — Read products | `http://localhost:4000/api/v1/products` | `https://carry-and-co-api.onrender.com/api/v1/products` | Public · 200 |
| **GET** — Read a seeded bag | `http://localhost:4000/api/v1/products/desk-tote` | `https://carry-and-co-api.onrender.com/api/v1/products/desk-tote` | Public · 200 |
| **GET** — 16-inch laptop compatibility | `http://localhost:4000/api/v1/products?laptop=16` | `https://carry-and-co-api.onrender.com/api/v1/products?laptop=16` | Public · 200 |
| **GET** — Budget ≤ ₱2,000 | `http://localhost:4000/api/v1/products?maxPrice=200000` | `https://carry-and-co-api.onrender.com/api/v1/products?maxPrice=200000` | Public · 200 |
| **GET** — Laptop and budget combined | `http://localhost:4000/api/v1/products?laptop=16&maxPrice=200000` | `https://carry-and-co-api.onrender.com/api/v1/products?laptop=16&maxPrice=200000` | Public · 200 |
| **GET** — Backpacks only | `http://localhost:4000/api/v1/products?category=backpacks` | `https://carry-and-co-api.onrender.com/api/v1/products?category=backpacks` | Public · 200 |
| **GET** — Search | `http://localhost:4000/api/v1/products?q=tote&limit=5` | `https://carry-and-co-api.onrender.com/api/v1/products?q=tote&limit=5` | Public · 200 |
| **GET** — Price lowest first | `http://localhost:4000/api/v1/products?sort=price-asc` | `https://carry-and-co-api.onrender.com/api/v1/products?sort=price-asc` | Public · 200 |

Expected: **200 OK**; matching records in `data`, and pagination in `meta` when applicable. Public products must be active, visible and not deleted. The seeded bag must exist.

Prices and monetary API fields are integer **centavos**: `200000` = ₱2,000, `150000` = ₱1,500, `15000` = ₱150.

## 4. Product CRUD

**Demo sequence:** Create → Read → Update → Adjust stock → Read stock history → Delete. Use the admin token on admin routes. The demo ID is `presentation-demo-bag`; if already used (even after deletion), replace it in every URL and the create body with a new slug, e.g. `presentation-demo-bag-02`.

| Request | Local URL | Render URL | Access · Expected status |
| --- | --- | --- | --- |
| **POST** — Create | `http://localhost:4000/api/v1/admin/products` | `https://carry-and-co-api.onrender.com/api/v1/admin/products` | Admin · 201 |
| **GET** — Read all (admin) | `http://localhost:4000/api/v1/admin/products` | `https://carry-and-co-api.onrender.com/api/v1/admin/products` | Admin · 200 |
| **GET** — Read one (public) | `http://localhost:4000/api/v1/products/presentation-demo-bag` | `https://carry-and-co-api.onrender.com/api/v1/products/presentation-demo-bag` | Public · 200 |
| **PATCH** — Update | `http://localhost:4000/api/v1/admin/products/presentation-demo-bag` | `https://carry-and-co-api.onrender.com/api/v1/admin/products/presentation-demo-bag` | Admin · 200 |
| **PATCH** — Update stock | `http://localhost:4000/api/v1/admin/products/presentation-demo-bag/stock` | `https://carry-and-co-api.onrender.com/api/v1/admin/products/presentation-demo-bag/stock` | Admin · 200 |
| **GET** — Stock history | `http://localhost:4000/api/v1/admin/products/presentation-demo-bag/stock` | `https://carry-and-co-api.onrender.com/api/v1/admin/products/presentation-demo-bag/stock` | Admin · 200 |
| **DELETE** — Delete (soft) | `http://localhost:4000/api/v1/admin/products/presentation-demo-bag` | `https://carry-and-co-api.onrender.com/api/v1/admin/products/presentation-demo-bag` | Admin · 204 |

### C — Create product (POST)

```json
{
  "id": "presentation-demo-bag",
  "name": "Presentation Demo Bag",
  "description": "A sample bag for the system demonstration.",
  "color": "Black",
  "image": "/images/backpack.svg",
  "background": "#e6e9de",
  "category_id": "backpacks",
  "price_cents": 150000,
  "stock": 10,
  "laptop_inches": 16,
  "monogram_cents": 15000,
  "active": true
}
```

The category `backpacks` must exist and be active. If necessary, use the categories endpoint to select an existing category ID. Slugs accept lowercase letters, digits, and single separating hyphens, not spaces.

### R — Read product (GET)

Use the **Read one** URL above; no request body. Refresh the storefront catalog or search for the demo product to show it appeared.

### U — Update product (PATCH)

```json
{
  "name": "Updated Demo Bag",
  "price_cents": 130000
}
```

Confirm the name and price with another GET. Other fields remain unchanged.

### U — Adjust stock (PATCH /stock)

```json
{
  "stock": 3,
  "reason": "Presentation stock adjustment"
}
```

GET stock history afterward. The stock change from 10 to 3 generates an admin low-stock notification (provided the bag is active and publicly visible). Check the bell, dashboard and activity logs.

### D — Delete product (DELETE)

No body. Expect **204 No Content**; another public GET returns **404**. Soft deletion preserves historical order references. Delete only the demo record.

## 5. Categories and coupons

| Request | Local URL | Render URL | Access · Expected status |
| --- | --- | --- | --- |
| **GET** — Read categories | `http://localhost:4000/api/v1/admin/categories` | `https://carry-and-co-api.onrender.com/api/v1/admin/categories` | Admin · 200 |
| **POST** — Create category | `http://localhost:4000/api/v1/admin/categories` | `https://carry-and-co-api.onrender.com/api/v1/admin/categories` | Admin · 201 |
| **PUT** — Update/deactivate category | `http://localhost:4000/api/v1/admin/categories/demo-bags` | `https://carry-and-co-api.onrender.com/api/v1/admin/categories/demo-bags` | Admin · 200 |
| **GET** — Read coupons | `http://localhost:4000/api/v1/admin/coupons` | `https://carry-and-co-api.onrender.com/api/v1/admin/coupons` | Admin · 200 |
| **POST** — Create coupon | `http://localhost:4000/api/v1/admin/coupons` | `https://carry-and-co-api.onrender.com/api/v1/admin/coupons` | Admin · 201 |
| **PUT** — Update/deactivate coupon | `http://localhost:4000/api/v1/admin/coupons/DEMO15` | `https://carry-and-co-api.onrender.com/api/v1/admin/coupons/DEMO15` | Admin · 200 |

### Create category (POST)

```json
{
  "id": "demo-bags",
  "name": "Demo Bags",
  "active": true
}
```

### Update category (PUT)

```json
{
  "name": "Updated Demo Bags",
  "active": true
}
```

To deactivate the same demo category, submit the full editable body with `"active": false`. Do not deactivate real categories: their bags would become unavailable to customers. Categories have no independent DELETE operation.

### Create coupon (POST)

```json
{
  "couponCode": "DEMO15",
  "kind": "percent",
  "value": 15,
  "minimum_cents": 50000,
  "expires_at": "2027-12-31T23:59:59Z",
  "max_uses": 20,
  "max_per_user": 1,
  "active": true
}
```

### Update or deactivate coupon (PUT)

```json
{
  "kind": "percent",
  "value": 20,
  "minimum_cents": 50000,
  "expires_at": "2027-12-31T23:59:59Z",
  "max_uses": 20,
  "max_per_user": 1,
  "active": false
}
```

Set `active` to true to keep the updated coupon available, or false to deactivate it. For `kind: "percent"`, value is a percentage (1–100); for `kind: "fixed"`, value is integer centavos. Use a future UTC ISO date for a usable coupon. Coupon codes must be unique and are uppercase. No coupon DELETE route is exposed.

### Why PATCH and PUT?

**PATCH** updates selected fields; **PUT** supplies the complete editable category or coupon. Both implement Update in CRUD.

## 6. Cart, checkout and orders

Use the customer token. Save `data.id` from checkout as `orderId` (the imported request does this automatically); this is your store order UUID, not the Maya checkout ID.

| Request | Local URL | Render URL | Access · Expected status |
| --- | --- | --- | --- |
| **GET** — Read cart | `http://localhost:4000/api/v1/cart` | `https://carry-and-co-api.onrender.com/api/v1/cart` | Customer · 200 |
| **PATCH** — Edit cart | `http://localhost:4000/api/v1/cart` | `https://carry-and-co-api.onrender.com/api/v1/cart` | Customer · 200 |
| **POST** — Quote checkout | `http://localhost:4000/api/v1/checkout/quote` | `https://carry-and-co-api.onrender.com/api/v1/checkout/quote` | Customer · 200 |
| **POST** — Create checkout | `http://localhost:4000/api/v1/checkout` | `https://carry-and-co-api.onrender.com/api/v1/checkout` | Customer · 201 |
| **GET** — My orders | `http://localhost:4000/api/v1/orders` | `https://carry-and-co-api.onrender.com/api/v1/orders` | Customer · 200 |
| **GET** — Order details | `http://localhost:4000/api/v1/orders/{{orderId}}` | `https://carry-and-co-api.onrender.com/api/v1/orders/{{orderId}}` | Owner/Admin · 200 |
| **POST** — Verify payment | `http://localhost:4000/api/v1/orders/{{orderId}}/verify` | `https://carry-and-co-api.onrender.com/api/v1/orders/{{orderId}}/verify` | Owner/Admin · 200 |
| **POST** — Cancel pending checkout | `http://localhost:4000/api/v1/orders/{{orderId}}/cancel` | `https://carry-and-co-api.onrender.com/api/v1/orders/{{orderId}}/cancel` | Owner/Admin · 200 if eligible and confirmed |
| **POST** — Restore failed order cart | `http://localhost:4000/api/v1/orders/{{orderId}}/restore-cart` | `https://carry-and-co-api.onrender.com/api/v1/orders/{{orderId}}/restore-cart` | Customer/owner · 200 if eligible |

### Add or set a cart line

```json
{
  "productId": "everyday-tote",
  "quantity": 1,
  "monogram": "MJ",
  "add": false
}
```

This sets the quantity of the line with those exact initials to 1. The seeded Everyday Tote supports monograms; check availability and current catalog configuration. Use `"monogram": ""` for non-personalized products. Set `add: true` with a positive quantity to add to the existing line. To remove a line, send the same product ID and monogram, quantity 0 and add false. Quantity must be 0–20 and within available stock.

### Calculate checkout total

```json
{
  "couponCode": "CARRY10"
}
```

The seeded coupon must be active, unexpired and eligible for the cart; use `"couponCode": ""` if it is not. `OLDDEAL` is the seeded expired-coupon demonstration. The server calculates subtotal, discounts, personalization, ₱120 shipping and final amount.

### Create a Maya Sandbox checkout

Headers:

- `Content-Type: application/json`
- Customer Bearer Token
- `Idempotency-Key: {{checkoutKey}}` (a new UUID for a new order)

Use the imported **Checkout → Create a sandbox checkout** request; its pre-request script creates `checkoutKey` automatically. For a manually created request, generate a UUID once in Postman using `{{$guid}}` and store that value in `checkoutKey`, then reuse it for a replay. Do not generate a different key for the same retry.

```json
{
  "shipping": {
    "name": "Demo Customer",
    "phone": "09000000000",
    "address": "DEMO ADDRESS - NOT FOR DELIVERY",
    "city": "Demo City",
    "postalCode": "0000"
  },
  "couponCode": ""
}
```

These fictional shipping fields are for the disposable Sandbox demo only. The customer needs a nonempty valid cart and no other active pending checkout. The API returns a 201 order with a checkout URL when Maya is configured. Copy `data.id` into `orderId`. Replaying the same body and idempotency key returns the existing order with 200.

Open only the official Maya Sandbox checkout URL returned by the API. Use [official Maya Sandbox test instruments](https://developers.maya.ph/reference/testing-and-validating-your-maya-checkout-integration). Do not use real cards or manually mark payment as successful. Return to the merchant, verify payment and look at the actual order status.

The verify, cancel and restore-cart requests above need no body. Cancel is only allowed for pending payments, subject to gateway confirmation. Restoring the cart applies to the customer's own cancelled, expired or failed order with available products; it replaces the current cart with the restored items.

### Maya webhook

| Request | Local URL | Render URL | Access · Expected status |
| --- | --- | --- | --- |
| **POST** — Maya webhook | `http://localhost:4000/api/v1/webhooks/maya` | `https://carry-and-co-api.onrender.com/api/v1/webhooks/maya` | Maya · 200 when accepted |

The gateway sends signed payment events to the configured public HTTPS webhook endpoint. Do not fabricate a payment event. The imported **Maya webhooks → Reject absent signature** test demonstrates rejection of an unsigned request. Local browser return verification can work without direct webhook delivery to localhost.

## 7. AI tools

| Request | Local URL | Render URL | Access · Expected status |
| --- | --- | --- | --- |
| **POST** — Bag Finder | `http://localhost:4000/api/v1/ai/discover` | `https://carry-and-co-api.onrender.com/api/v1/ai/discover` | Public · 200 or provider/config 503 |
| **POST** — Shopping Assistant | `http://localhost:4000/api/v1/ai/assistant` | `https://carry-and-co-api.onrender.com/api/v1/ai/assistant` | Public · 200, including fallback |
| **POST** — Visual Bag Search | `http://localhost:4000/api/v1/ai/visual-search` | `https://carry-and-co-api.onrender.com/api/v1/ai/visual-search` | Public · 200 or provider 503 |
| **POST** — Inventory Advisor | `http://localhost:4000/api/v1/admin/ai/inventory` | `https://carry-and-co-api.onrender.com/api/v1/admin/ai/inventory` | Admin · 200, including rules fallback |

### Bag Finder

```json
{
  "prompt": "A bag for my 16-inch laptop under 2000 pesos"
}
```

### Shopping Assistant

```json
{
  "prompt": "Does the Desk to Dinner Tote fit a 16-inch laptop?",
  "history": []
}
```

### Visual Bag Search

The easiest working request is **Discovery → Find similar bags by photo** in the imported collection. It includes prepared Base64 data. For your own demo photo, open a PowerShell terminal **at the project root** and copy a bundled example image as Base64:

```powershell
[Convert]::ToBase64String([System.IO.File]::ReadAllBytes((Resolve-Path "frontend/public/images/photos/campus-pack-360.webp").Path)) | Set-Clipboard
```

Create the Postman environment variable `bagPhotoBase64` and paste the clipboard into its value. Use Body → raw → JSON:

```json
{
  "mimeType": "image/webp",
  "data": "{{bagPhotoBase64}}"
}
```

Do not include a data-URL prefix. Use the matching supported MIME type for your image; the decoded request image must be at most 1 MiB. The website separately accepts larger original photos and resizes them before sending. Do not send personal photos.

### Inventory Advisor

No request body. Select the administrator's Bearer Token. The result contains current stock, verified sales, replenishment recommendations and explanations. It does not modify stock. Show the AI-assisted flag and report criteria.

Live AI responses require a configured, available Gemini service. Treat fallback results separately from `aiAssisted: true`; unavailable services may return 503. Rate-limited requests return 429.

## 8. Admin, activity and notifications

| Request | Local URL | Render URL | Access · Expected status |
| --- | --- | --- | --- |
| **GET** — Dashboard | `http://localhost:4000/api/v1/admin/dashboard` | `https://carry-and-co-api.onrender.com/api/v1/admin/dashboard` | Admin · 200 |
| **GET** — Admin orders | `http://localhost:4000/api/v1/admin/orders` | `https://carry-and-co-api.onrender.com/api/v1/admin/orders` | Admin · 200 |
| **GET** — Filter paid orders | `http://localhost:4000/api/v1/admin/orders?status=paid` | `https://carry-and-co-api.onrender.com/api/v1/admin/orders?status=paid` | Admin · 200 |
| **PATCH** — Update order status | `http://localhost:4000/api/v1/admin/orders/{{orderId}}` | `https://carry-and-co-api.onrender.com/api/v1/admin/orders/{{orderId}}` | Admin · 200 if valid |
| **GET** — Activity logs | `http://localhost:4000/api/v1/admin/activity` | `https://carry-and-co-api.onrender.com/api/v1/admin/activity` | Admin · 200 |
| **GET** — Inventory activity | `http://localhost:4000/api/v1/admin/activity?category=inventory` | `https://carry-and-co-api.onrender.com/api/v1/admin/activity?category=inventory` | Admin · 200 |
| **GET** — Notification inbox | `http://localhost:4000/api/v1/notifications` | `https://carry-and-co-api.onrender.com/api/v1/notifications` | Signed-in · 200 |
| **GET** — Unread inbox filter | `http://localhost:4000/api/v1/notifications?unread=true` | `https://carry-and-co-api.onrender.com/api/v1/notifications?unread=true` | Signed-in · 200 |
| **GET** — Unread count | `http://localhost:4000/api/v1/notifications/unread-count` | `https://carry-and-co-api.onrender.com/api/v1/notifications/unread-count` | Signed-in · 200 |
| **PATCH** — Mark one read | `http://localhost:4000/api/v1/notifications/{{notificationId}}/read` | `https://carry-and-co-api.onrender.com/api/v1/notifications/{{notificationId}}/read` | Signed-in · 200 |
| **PATCH** — Mark all read | `http://localhost:4000/api/v1/notifications/read-all` | `https://carry-and-co-api.onrender.com/api/v1/notifications/read-all` | Signed-in · 200 |

### Update order status (PATCH)

For an already **verified Paid** demo order:

```json
{
  "status": "processing"
}
```

Then use `"shipped"`, then `"delivered"` in separate requests. Only valid next transitions are permitted; do not request `"paid"` as an admin shortcut. Paid status comes from backend verification with Maya.

For notifications, copy an actual returned notification UUID to `notificationId`. The mark-one and mark-all actions require no JSON body. Use the token of the inbox owner; changing admin/customer tokens changes which inbox is returned. A new order, actual payment verification, stock threshold crossing, or order transition can create notifications. Product/category/coupon changes and existing order/stock history show in admin activity logs.

## 9. Response codes and troubleshooting

A health response looks like:

```json
{
  "success": true,
  "data": {
    "status": "ok"
  },
  "meta": {}
}
```

| Status | Meaning in Carry & Co. |
| --- | --- |
| 200 OK | Successful read, login, update or processing |
| 201 Created | New customer, product, category, coupon or checkout |
| 204 No Content | Successful product soft deletion |
| 400 Bad Request | Invalid JSON |
| 401 Unauthorized | Missing, invalid or expired login token; missing webhook signature |
| 403 Forbidden | Signed-in customer requested an administrator-only resource |
| 404 Not Found | Missing/hidden resource or record not owned by authenticated recipient |
| 409 Conflict | Duplicate record, stock conflict, checkout conflict or invalid order transition |
| 422 Unprocessable Content | Invalid fields, expired/invalid coupon or malformed image |
| 429 Too Many Requests | Wait before retrying a rate-limited operation |
| 503 Service Unavailable | Provider or service unavailable |

If you encounter:

- **Connection refused / ECONNREFUSED:** start the local backend (4000); Vite's 5173 port is the frontend.
- **Missing .env or JWT_SECRET:** restore the proper private backend environment file. Do not publish it.
- **401:** authenticate again and choose the correct Bearer Token.
- **403:** use the admin token for admin-only routes. A deliberate customer access rejection is a valid test result.
- **404:** verify the actual record's ID/slug; public products must still be visible.
- **409:** use a unique demo ID/code or check remaining stock/checkout status.
- **422:** Body → raw → JSON; check exact required fields, slug format, quantities, and integer centavos.
- **503:** check configured Maya/Gemini availability; a sandbox payment or AI result can depend on external provider state.
- **Render slow to respond:** try the health endpoint first, allow the service to become available, and use the local API if your demo service is unreachable.

## 10. Presentation checklist

Recommended order — no need to run every request during the presentation:

- [ ] GET health and show the versioned REST API on Swagger.
- [ ] Sign in as both customer and admin. GET admin dashboard as admin, then use the customer token for the same request to show the expected 403 rejection.
- [ ] Create, read and update the temporary product. Change stock from 10 to 3 and show the stock history, low-stock notification and activity feed. Finally, delete only that demo product and show the public GET returns 404.
- [ ] Filter catalog by 16-inch laptop and budget. Sign in as customer, set a monogrammed cart line and calculate the coupon quote. Show two business-specific features: laptop compatibility and monogram personalization.
- [ ] Run Bag Finder, Shopping Assistant, Visual Bag Search and Admin Inventory Advisor.
- [ ] Show a Sandbox checkout and verified order, customer/admin notifications, and admin fulfillment only if the test transaction is successful.
- [ ] Show existing [Swagger](../backend/openapi.yaml) documentation, Postman collection, PWA installability and offline browsing as relevant.

For feature code locations, consult [integration-notes.md](../docs/integration-notes.md); for detailed test results, see [test-plan.md](../docs/test-plan.md).

This reference supplements the existing API documentation and test collection; it does not change the software or the instructor’s requirements.

## 11. Verification

| Check | Result |
| --- | --- |
| Local and Render URL paths compared against the OpenAPI specification | All 41 distinct API operations match |
| Automated backend integration tests | 18 passed, 0 failed |
| Imported Postman collection | 53 requests, 118 assertions passed, 0 failures |
| Additional copy-paste example sequence, including the actual Markdown JSON bodies | 53 requests produced their expected outcomes, 0 failures |
| Render public health | HTTP 200, status ok |
| Render public laptop/budget filter | Success; 3 matching products at the time of the check |

The local tests used an isolated disposable PostgreSQL database and controlled Maya/Gemini responses, not production data. The Render checks were read-only; live authenticated writes, provider credentials and actual payments were not tested. Recheck them in your authorized test environment before presenting.
