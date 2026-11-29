# Carry & Co. — Postman copy-and-paste guide

**Verified against:** GitHub main, revision `2b844b5` (PR #12).

**Updated:** November 30, 2026 (Philippine time).

This is a practical reference for testing the current Carry & Co. REST API. It supplements the existing [Postman collection](collection.json), [environment template](environment.example.json), [Swagger specification](../backend/openapi.yaml), and [test plan](../docs/test-plan.md). It does not change the application or its original requirements.

The tables below contain both complete URLs. Choose **one** environment and keep using it consistently for the same login, cart, checkout and order. Each request uses the same HTTP method and JSON body in both environments.

## 1. Prepare before opening Postman

| Service | Local (VS Code) | Deployed |
| --- | --- | --- |
| Storefront | http://localhost:5173/ | https://carry-and-co.vercel.app/ |
| API base | http://localhost:4000/api/v1 | https://carry-and-co-api.onrender.com/api/v1 |
| Health | http://localhost:4000/api/v1/health | https://carry-and-co-api.onrender.com/api/v1/health |
| Swagger | http://localhost:4000/api-docs | https://carry-and-co-api.onrender.com/api-docs |

### Local setup

1. Open the project root in VS Code. Check Node.js 22.12 or newer.
2. Open a terminal in **backend**. Verify your private environment configuration with `Test-Path .env`. It must return True. Recover your existing private file if needed; a source-only ZIP contains only the template.
3. In the backend terminal, install dependencies once with `npm.cmd ci`, then run `npm.cmd run dev`. Wait for **Carry & Co. API listening on port 4000**.
4. In a second terminal already inside **frontend**, run `npm.cmd ci` if necessary, then `npm.cmd run dev`. Open http://localhost:5173/.
5. Open the local health URL in Postman first. It should return HTTP 200 and `data.status: "ok"`.

**Important:** localhost does not necessarily mean a separate database. If the local `DATABASE_URL` points to the same Supabase database as Render, changes affect the deployed store too. Use a disposable seeded database for the full test collection and state-changing demonstrations. Do not reset your existing database or run destructive requests against real catalog records. Use a unique test product, category, coupon and account. No real payment cards should be entered in Maya Sandbox.

### Postman setup

- Import `postman/collection.json` and `postman/environment.example.json`.
- Select **Carry & Co. Local Sandbox**, or duplicate it as a separate Render environment.
- For the imported collection, set `baseUrl` to the desired API base shown above. For a manually created request, simply paste the complete URL from this guide.
- Fill `customerEmail`, `customerPassword`, `adminEmail` and `adminPassword` in the selected private environment. The recorded seeded emails are `jamie@carry.test` and `admin@carry.test`; use the passwords configured when the accounts were actually created. No live passwords or provider keys belong in this document.
- Sign in using the prepared login requests. Their response tests automatically save `customerToken` and `adminToken`. If creating a request manually, copy the returned `data.token` into the corresponding environment variable.
- For JSON requests select **Body → raw → JSON**, which sets `Content-Type: application/json`. No body is needed for the listed GET requests, product DELETE, payment verify/cancel/restore, Inventory Advisor, and mark-as-read operations.
- Set `sandboxConfigured` and `aiConfigured` to match the API under test when running the imported collection. These are expected-result flags, not credentials, and do not configure the providers.

### Authorization legend used throughout

| Label | Postman Authorization tab |
| --- | --- |
| Public | No Auth |
| Customer | Bearer Token → `{{customerToken}}` |
| Admin | Bearer Token → `{{adminToken}}` |
| Signed-in | Bearer Token for the account whose data you want |
| Owner/Admin | Order owner's customer token or authorized admin token, where supported |
| Maya | Provider-signed webhook; not a normal bearer-token request |

Never paste "Bearer" again in the token field when selecting Postman's Bearer Token type. The JWT expires after one hour; sign in again if necessary. On a manually created request you may instead use the header `Authorization: Bearer {{adminToken}}` (or the customer token).

## 2. Health and authentication

| Operation | Method | Local URL | Render URL | Auth | Expected |
| --- | --- | --- | --- | --- | --- |
| Health | GET | `http://localhost:4000/api/v1/health` | `https://carry-and-co-api.onrender.com/api/v1/health` | Public | 200 |
| Register customer | POST | `http://localhost:4000/api/v1/auth/register` | `https://carry-and-co-api.onrender.com/api/v1/auth/register` | Public | 201 |
| Login | POST | `http://localhost:4000/api/v1/auth/login` | `https://carry-and-co-api.onrender.com/api/v1/auth/login` | Public | 200 |
| Current account | GET | `http://localhost:4000/api/v1/auth/me` | `https://carry-and-co-api.onrender.com/api/v1/auth/me` | Signed-in | 200 |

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

## 3. Public catalog and product filtering

All use **GET**, no authorization and no JSON body.

| Feature | Local URL | Render URL |
| --- | --- | --- |
| Browse categories | `http://localhost:4000/api/v1/categories` | `https://carry-and-co-api.onrender.com/api/v1/categories` |
| Read products | `http://localhost:4000/api/v1/products` | `https://carry-and-co-api.onrender.com/api/v1/products` |
| Read a seeded bag | `http://localhost:4000/api/v1/products/desk-tote` | `https://carry-and-co-api.onrender.com/api/v1/products/desk-tote` |
| 16-inch laptop compatibility | `http://localhost:4000/api/v1/products?laptop=16` | `https://carry-and-co-api.onrender.com/api/v1/products?laptop=16` |
| Budget ≤ ₱2,000 | `http://localhost:4000/api/v1/products?maxPrice=200000` | `https://carry-and-co-api.onrender.com/api/v1/products?maxPrice=200000` |
| Laptop and budget combined | `http://localhost:4000/api/v1/products?laptop=16&maxPrice=200000` | `https://carry-and-co-api.onrender.com/api/v1/products?laptop=16&maxPrice=200000` |
| Backpacks only | `http://localhost:4000/api/v1/products?category=backpacks` | `https://carry-and-co-api.onrender.com/api/v1/products?category=backpacks` |
| Search | `http://localhost:4000/api/v1/products?q=tote&limit=5` | `https://carry-and-co-api.onrender.com/api/v1/products?q=tote&limit=5` |
| Price lowest first | `http://localhost:4000/api/v1/products?sort=price-asc` | `https://carry-and-co-api.onrender.com/api/v1/products?sort=price-asc` |

Expected: HTTP 200, matching `data` records and pagination metadata when applicable. A product must be active, its category visible, and not soft-deleted to appear publicly. The seeded bag lookup assumes the record still exists and is visible.

Prices and monetary API fields are integer **centavos**: `200000` = ₱2,000, `150000` = ₱1,500, `15000` = ₱150.

## 4. Product CRUD — demonstrate this first

**Use an admin token for the admin endpoints.** These example URLs consistently use the fictional product ID `presentation-demo-bag`. If it already exists (including a soft-deleted record), replace the ID in the create body and every associated URL with a fresh lowercase slug such as `presentation-demo-bag-02`.

| Operation | Method | Local URL | Render URL | Auth | Expected |
| --- | --- | --- | --- | --- | --- |
| Create | POST | `http://localhost:4000/api/v1/admin/products` | `https://carry-and-co-api.onrender.com/api/v1/admin/products` | Admin | 201 |
| Read all (admin) | GET | `http://localhost:4000/api/v1/admin/products` | `https://carry-and-co-api.onrender.com/api/v1/admin/products` | Admin | 200 |
| Read one (public) | GET | `http://localhost:4000/api/v1/products/presentation-demo-bag` | `https://carry-and-co-api.onrender.com/api/v1/products/presentation-demo-bag` | Public | 200 |
| Update | PATCH | `http://localhost:4000/api/v1/admin/products/presentation-demo-bag` | `https://carry-and-co-api.onrender.com/api/v1/admin/products/presentation-demo-bag` | Admin | 200 |
| Update stock | PATCH | `http://localhost:4000/api/v1/admin/products/presentation-demo-bag/stock` | `https://carry-and-co-api.onrender.com/api/v1/admin/products/presentation-demo-bag/stock` | Admin | 200 |
| Stock history | GET | `http://localhost:4000/api/v1/admin/products/presentation-demo-bag/stock` | `https://carry-and-co-api.onrender.com/api/v1/admin/products/presentation-demo-bag/stock` | Admin | 200 |
| Delete (soft) | DELETE | `http://localhost:4000/api/v1/admin/products/presentation-demo-bag` | `https://carry-and-co-api.onrender.com/api/v1/admin/products/presentation-demo-bag` | Admin | 204 |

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

This changes only the name and price. GET the product again to confirm the change.

### U — Adjust stock (PATCH /stock)

```json
{
  "stock": 3,
  "reason": "Presentation stock adjustment"
}
```

GET stock history afterward. The stock change from 10 to 3 generates an admin low-stock notification (provided the bag is active and publicly visible). Check the bell, dashboard and activity logs.

### D — Delete product (DELETE)

No JSON body. Expected 204, so the response has no content. GET the public product URL again and expect 404. The product is removed from the active catalog while existing order references are preserved. Delete only the temporary demo record.

## 5. Category and coupon management

| Operation | Method | Local URL | Render URL | Auth | Expected |
| --- | --- | --- | --- | --- | --- |
| Read categories | GET | `http://localhost:4000/api/v1/admin/categories` | `https://carry-and-co-api.onrender.com/api/v1/admin/categories` | Admin | 200 |
| Create category | POST | `http://localhost:4000/api/v1/admin/categories` | `https://carry-and-co-api.onrender.com/api/v1/admin/categories` | Admin | 201 |
| Update/deactivate category | PUT | `http://localhost:4000/api/v1/admin/categories/demo-bags` | `https://carry-and-co-api.onrender.com/api/v1/admin/categories/demo-bags` | Admin | 200 |
| Read coupons | GET | `http://localhost:4000/api/v1/admin/coupons` | `https://carry-and-co-api.onrender.com/api/v1/admin/coupons` | Admin | 200 |
| Create coupon | POST | `http://localhost:4000/api/v1/admin/coupons` | `https://carry-and-co-api.onrender.com/api/v1/admin/coupons` | Admin | 201 |
| Update/deactivate coupon | PUT | `http://localhost:4000/api/v1/admin/coupons/DEMO15` | `https://carry-and-co-api.onrender.com/api/v1/admin/coupons/DEMO15` | Admin | 200 |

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

Both satisfy the **Update** operation in CRUD. Products, cart lines, stock, orders and notifications use PATCH for focused changes. Category and coupon PUT requests supply all their editable fields. Products have an explicit soft-delete endpoint; categories/coupons are deactivated.

## 6. Cart, checkout and orders

Sign in as the demo customer first. Use the UUID returned by checkout, not a product ID or a Maya checkout ID. Store it as the Postman environment variable `orderId` (the imported checkout request automatically does this).

| Operation | Method | Local URL | Render URL | Auth | Expected |
| --- | --- | --- | --- | --- | --- |
| Read cart | GET | `http://localhost:4000/api/v1/cart` | `https://carry-and-co-api.onrender.com/api/v1/cart` | Customer | 200 |
| Edit cart | PATCH | `http://localhost:4000/api/v1/cart` | `https://carry-and-co-api.onrender.com/api/v1/cart` | Customer | 200 |
| Quote checkout | POST | `http://localhost:4000/api/v1/checkout/quote` | `https://carry-and-co-api.onrender.com/api/v1/checkout/quote` | Customer | 200 |
| Create checkout | POST | `http://localhost:4000/api/v1/checkout` | `https://carry-and-co-api.onrender.com/api/v1/checkout` | Customer | 201 |
| My orders | GET | `http://localhost:4000/api/v1/orders` | `https://carry-and-co-api.onrender.com/api/v1/orders` | Customer | 200 |
| Order details | GET | `http://localhost:4000/api/v1/orders/{{orderId}}` | `https://carry-and-co-api.onrender.com/api/v1/orders/{{orderId}}` | Owner/Admin | 200 |
| Verify payment | POST | `http://localhost:4000/api/v1/orders/{{orderId}}/verify` | `https://carry-and-co-api.onrender.com/api/v1/orders/{{orderId}}/verify` | Owner/Admin | 200 |
| Cancel pending checkout | POST | `http://localhost:4000/api/v1/orders/{{orderId}}/cancel` | `https://carry-and-co-api.onrender.com/api/v1/orders/{{orderId}}/cancel` | Owner/Admin | 200 if eligible and confirmed |
| Restore failed order cart | POST | `http://localhost:4000/api/v1/orders/{{orderId}}/restore-cart` | `https://carry-and-co-api.onrender.com/api/v1/orders/{{orderId}}/restore-cart` | Customer/owner | 200 if eligible |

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

| Method | Local URL | Render URL | Auth |
| --- | --- | --- | --- |
| POST | `http://localhost:4000/api/v1/webhooks/maya` | `https://carry-and-co-api.onrender.com/api/v1/webhooks/maya` | Maya provider signature |

The gateway sends signed payment events to the configured public HTTPS webhook endpoint. Do not fabricate a payment event. The imported **Maya webhooks → Reject absent signature** test demonstrates rejection of an unsigned request. Local browser return verification can work without direct webhook delivery to localhost.

## 7. AI features

| Feature | Method | Local URL | Render URL | Auth | Expected |
| --- | --- | --- | --- | --- | --- |
| Bag Finder | POST | `http://localhost:4000/api/v1/ai/discover` | `https://carry-and-co-api.onrender.com/api/v1/ai/discover` | Public | 200 or provider/config 503 |
| Shopping Assistant | POST | `http://localhost:4000/api/v1/ai/assistant` | `https://carry-and-co-api.onrender.com/api/v1/ai/assistant` | Public | 200, including fallback |
| Visual Bag Search | POST | `http://localhost:4000/api/v1/ai/visual-search` | `https://carry-and-co-api.onrender.com/api/v1/ai/visual-search` | Public | 200 or provider 503 |
| Inventory Advisor | POST | `http://localhost:4000/api/v1/admin/ai/inventory` | `https://carry-and-co-api.onrender.com/api/v1/admin/ai/inventory` | Admin | 200, including rules fallback |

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

All AI requests require a working backend and the appropriate Gemini configuration for a live AI response. If the provider is unavailable, fallback/503 behavior is expected according to the tool; do not claim a fallback is a successful Gemini call. Repeated calls can be rate-limited (429).

## 8. Admin dashboard, orders, activity and notifications

| Operation | Method | Local URL | Render URL | Auth | Expected |
| --- | --- | --- | --- | --- | --- |
| Dashboard | GET | `http://localhost:4000/api/v1/admin/dashboard` | `https://carry-and-co-api.onrender.com/api/v1/admin/dashboard` | Admin | 200 |
| Admin orders | GET | `http://localhost:4000/api/v1/admin/orders` | `https://carry-and-co-api.onrender.com/api/v1/admin/orders` | Admin | 200 |
| Filter paid orders | GET | `http://localhost:4000/api/v1/admin/orders?status=paid` | `https://carry-and-co-api.onrender.com/api/v1/admin/orders?status=paid` | Admin | 200 |
| Update order status | PATCH | `http://localhost:4000/api/v1/admin/orders/{{orderId}}` | `https://carry-and-co-api.onrender.com/api/v1/admin/orders/{{orderId}}` | Admin | 200 if valid |
| Activity logs | GET | `http://localhost:4000/api/v1/admin/activity` | `https://carry-and-co-api.onrender.com/api/v1/admin/activity` | Admin | 200 |
| Inventory activity | GET | `http://localhost:4000/api/v1/admin/activity?category=inventory` | `https://carry-and-co-api.onrender.com/api/v1/admin/activity?category=inventory` | Admin | 200 |
| Notification inbox | GET | `http://localhost:4000/api/v1/notifications` | `https://carry-and-co-api.onrender.com/api/v1/notifications` | Signed-in | 200 |
| Unread inbox filter | GET | `http://localhost:4000/api/v1/notifications?unread=true` | `https://carry-and-co-api.onrender.com/api/v1/notifications?unread=true` | Signed-in | 200 |
| Unread count | GET | `http://localhost:4000/api/v1/notifications/unread-count` | `https://carry-and-co-api.onrender.com/api/v1/notifications/unread-count` | Signed-in | 200 |
| Mark one read | PATCH | `http://localhost:4000/api/v1/notifications/{{notificationId}}/read` | `https://carry-and-co-api.onrender.com/api/v1/notifications/{{notificationId}}/read` | Signed-in | 200 |
| Mark all read | PATCH | `http://localhost:4000/api/v1/notifications/read-all` | `https://carry-and-co-api.onrender.com/api/v1/notifications/read-all` | Signed-in | 200 |

### Update order status (PATCH)

For an already **verified Paid** demo order:

```json
{
  "status": "processing"
}
```

Then use `"shipped"`, then `"delivered"` in separate requests. Only valid next transitions are permitted; do not request `"paid"` as an admin shortcut. Paid status comes from backend verification with Maya.

For notifications, copy an actual returned notification UUID to `notificationId`. The mark-one and mark-all actions require no JSON body. Use the token of the inbox owner; changing admin/customer tokens changes which inbox is returned. A new order, actual payment verification, stock threshold crossing, or order transition can create notifications. Product/category/coupon changes and existing order/stock history show in admin activity logs.

## 9. Expected response and common errors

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

## 10. Recommended live walkthrough

You do not need to run all 53 prepared requests during a presentation. A compact sequence is:

1. GET health and show the versioned REST API on Swagger.
2. Sign in as both customer and admin. GET admin dashboard as admin, then use the customer token for the same request to show the expected 403 rejection.
3. Create, read and update the temporary product. Change stock from 10 to 3 and show the stock history, low-stock notification and activity feed. Finally, delete only that demo product and show the public GET returns 404.
4. Filter catalog by 16-inch laptop and budget. Sign in as customer, set a monogrammed cart line and calculate the coupon quote. Show two business-specific features: laptop compatibility and monogram personalization.
5. Run Bag Finder, Shopping Assistant, Visual Bag Search and Admin Inventory Advisor.
6. Show a Sandbox checkout and verified order, customer/admin notifications, and admin fulfillment only if the test transaction is successful.
7. Show existing [Swagger](../backend/openapi.yaml) documentation, Postman collection, PWA installability and offline browsing as relevant.

For feature code locations, consult [integration-notes.md](../docs/integration-notes.md); for detailed test results, see [test-plan.md](../docs/test-plan.md).

**Verification scope:** All 41 distinct HTTP API operations are listed above; the imported collection also has extra examples and rejection cases (53 requests). Provider responses, live credentials, stock and data can change. Controlled local tests establish that the documented API implementation works; recheck live health and provider integrations before the presentation. This is supplementary documentation, not a new requirement or replacement for the instructor's original rubric.

## 11. Recorded verification — November 30, 2026

| Check | Result |
| --- | --- |
| Local and Render URL paths compared against the OpenAPI specification | All 41 distinct API operations match |
| Automated backend integration tests | 18 passed, 0 failed |
| Imported Postman collection | 53 requests, 118 assertions passed, 0 failures |
| Additional copy-paste example sequence, including the actual Markdown JSON bodies | 53 requests produced their expected outcomes, 0 failures |
| Render public health | HTTP 200, status ok |
| Render public laptop/budget filter | Success; 3 matching products at the time of the check |

The local tests used an isolated disposable PostgreSQL database and controlled Maya/Gemini responses, not production data. The Render checks were read-only; live authenticated writes, provider credentials and actual payments were not tested. Recheck them in your authorized test environment before presenting.
