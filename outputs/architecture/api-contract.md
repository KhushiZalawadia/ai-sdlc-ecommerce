# Kartly E-commerce API Contract

No API contract is required for the static header/footer content. The Bag counter is the exception: it reads the bag state described under Add to Bag below. Footer text items, app badges, and social icons have no destinations and do not navigate.

| Endpoint | Method | Path | Auth | Request | Response | Errors |
|---|---|---|---|---|---|---|
| None — no endpoints in scope | None | None | None | None | None | None |

## Shop by Category

| Endpoint | Method | Path | Auth | Request | Response | Errors |
|---|---|---|---|---|---|---|
| Category list | GET | `/api/v1/categories` | No authentication is specified by the story. Public read is the smallest conventional assumption; clarification is required if JWT authentication or a customer role is intended. | `None`; no query parameters or request body. | `200 OK` with a JSON array. Each item requires `name: string` and `image: string`, and may omit `discount: string`; for example, `[{"name":"Kids Wear","image":"<image-url>","discount":"UP TO 60% OFF"}]`. The backend supplies `discount` display text without client calculation. A successful empty array `[]` is valid. | Fetch failures return the standard error shape: `500 Internal Server Error` with `{ "error": { "code": "STRING", "message": "STRING" } }`. Loading and fetch-failure presentation states, including the centered "No Data to load. Please try again later." block, are frontend behaviors. |

## Category Product Listing

| Endpoint | Method | Path | Auth | Request | Response | Errors |
|---|---|---|---|---|---|---|
| Category product list | GET | `/api/v1/categories/{categoryId}/products` | Public read; no authentication is required. Do not add JWT or roles to this endpoint unless a future product decision changes the public-read convention. | `categoryId` Guid path parameter and optional `page`, `pageSize`, `sort`, `inStockOnly` query parameters; no request body. | `200 OK` with a paginated category-product envelope. | `400` invalid Guid or query input; `404` category not found; `401` only if authentication is later enabled and a valid public read is no longer assumed; `500` repository failure. |

### Path Parameters

| Field | Type | Required | Nullable | Notes |
|---|---|---|---|---|
| `categoryId` | Guid string | Yes | No | Guid string format, for example `7d0c9c9f-0f3a-4a7d-a7d8-9d7fb67b1e22`; a malformed value is 400 and a valid unknown Guid is 404. |

### Query Parameters

| Field | Type | Required | Nullable | Notes |
|---|---|---|---|---|
| `page` | integer | No | No | Default `1`; valid range `1` to `totalPages`. Page 1 is the first page. |
| `pageSize` | integer | No | No | Default `20`; valid range `1` through `100`, inclusive. |
| `sort` | enum string | No | No | Default `default`. Allowed values: `default`, `price_asc`, `price_desc`, `newest`, `popular`. |
| `inStockOnly` | boolean | No | No | Default `false`; `true` excludes out-of-stock products. |

### Success Response

```json
{
  "categoryId": "7d0c9c9f-0f3a-4a7d-a7d8-9d7fb67b1e22",
  "categoryName": "Kids Wear",
  "page": 1,
  "pageSize": 20,
  "totalCount": 42,
  "totalPages": 3,
  "items": []
}
```

### Response Envelope Schema

| Field | Type | Required | Nullable | Notes |
|---|---|---|---|---|
| `categoryId` | Guid string | Yes | No | Echoes the existing category Guid. |
| `categoryName` | string | Yes | No | Category name returned by the category record. |
| `page` | integer | Yes | No | Echoes the validated applied page. |
| `pageSize` | integer | Yes | No | Echoes the validated applied page size. |
| `totalCount` | integer | Yes | No | Number of products matching category, sort, and `inStockOnly` before pagination. |
| `totalPages` | integer | Yes | No | `ceil(totalCount / pageSize)`; 0 for an empty result set. |
| `items` | array | Yes | No | Never `null`; returns `[]` for an empty or filtered-empty category. |

### Product Item Schema

| Field | Type | Required | Nullable | Notes |
|---|---|---|---|---|
| `id` | Guid string | Yes | No | Stable product identifier. |
| `name` | string | Yes | No | Product display name. |
| `image` | string | Yes | No | Absolute image URL; an unavailable URL is handled by the FE fallback. |
| `price` | number | Conditional | No | Numeric price; required when `inStock=true`; omit for out-of-stock products. |
| `compareAtPrice` | number | No | No | Optional numeric original price; omit when absent. |
| `currency` | string | Yes | No | ISO-style currency code; expected value `INR`. |
| `discountText` | string | No | No | Optional backend display text; omit when absent. |
| `discountPercent` | integer | No | No | Optional percentage value; omit when absent. |
| `inStock` | boolean | Yes | No | Out-of-stock cards are greyed out and disabled; API includes these products when `inStockOnly=false`. |
| `rating` | number | No | No | Optional numeric rating; omit when absent. |
| `reviewCount` | integer | No | No | Optional review count; omit when absent. |
| `brand` | string | No | No | Optional brand name; omit when absent. |
| `colors` | array of strings | No | No | Optional values; omit when absent rather than sending `null`; use `[]` only for a deliberately populated empty array contract. |
| `sizes` | array of strings | No | No | Optional values; omit when absent rather than sending `null`; use `[]` only for a deliberately populated empty array contract. |

Example in-stock item:

```json
{
  "id": "d56b2d8e-0a8e-43c7-b07f-bc10baf3bde9",
  "name": "Printed Cotton T-Shirt",
  "image": "https://cdn.example.com/products/d56b2d8e.jpg",
  "price": 799.5,
  "compareAtPrice": 999,
  "currency": "INR",
  "discountText": "20% OFF",
  "discountPercent": 20,
  "inStock": true,
  "rating": 4.3,
  "reviewCount": 128,
  "brand": "Kartly",
  "colors": ["Blue", "Black"],
  "sizes": ["S", "M", "L"]
}
```

Example out-of-stock item:

```json
{
  "id": "1f24fa4d-61bc-47ef-b1df-f7a9f5d8147d",
  "name": "Printed Cotton T-Shirt",
  "image": "https://cdn.example.com/products/1f24fa4d.jpg",
  "currency": "INR",
  "inStock": false,
  "brand": "Kartly"
}
```

### Sorting and Deterministic Ordering

| Sort | Ordering |
|---|---|
| `default` | Stable descending popularity or newest-backed default; if no independent ranking is specified, use `created_at DESC, id ASC` until an owner approves a separate default. |
| `price_asc` | `price ASC NULLS LAST, id ASC` |
| `price_desc` | `price DESC NULLS LAST, id ASC` |
| `newest` | `created_at DESC, id ASC` |
| `popular` | Owner-approved popularity key DESC, then `id ASC`; blocked until the ranking field is approved. |

The `id` Guid tie-breaker is mandatory for every sort. Sort value does not change `totalCount` or `totalPages`, and the complete order remains stable for valid sequential pages.

### Validation Rules

| Input | Rule | Failure |
|---|---|---|
| `categoryId` | Required Guid string | 400 for missing or malformed Guid; 404 for valid unknown Guid |
| `page` | Integer, minimum 1 | 400 for non-integer or less than 1; for a non-empty category, 400 for a page greater than `totalPages`; absent applies 1 |
| `pageSize` | Integer, 1 through 100 | 400 for non-integer or outside range |
| `sort` | One of `default`, `price_asc`, `price_desc`, `newest`, `popular` | 400 for unsupported or malformed value |
| `inStockOnly` | Boolean `true` or `false` | 400 for other values |

For an existing category with no products, `page=1`, the valid default page size, and no unsupported filters: return 200 with `items: []`, `totalCount: 0`, and `totalPages: 0`. Empty filtered results use the same 200 response.

### Errors

| Status | When | Body |
|---|---|---|
| 400 | Missing/malformed Guid or invalid query input | `{ "error": { "code": "INVALID_REQUEST", "message": "STRING" } }` |
| 404 | Valid Guid that does not identify an existing category | `{ "error": { "code": "CATEGORY_NOT_FOUND", "message": "STRING" } }` |
| 401 | Only if authentication is later enabled and credentials or customer role are required | `{ "error": { "code": "UNAUTHORIZED", "message": "STRING" } }` |
| 500 | Persistence or unexpected repository failure | `{ "error": { "code": "INTERNAL_ERROR", "message": "STRING" } }` |

No error response contains `items`, product pagination data, database details, or stack traces.

### Contracts and Invariants

**The FE may rely on**

- `items` is always an array and is never `null`.
- Optional item fields are omitted instead of sent as `null`.
- `categoryId`, `categoryName`, `page`, `pageSize`, `totalCount`, and `totalPages` are present on every 200 response.
- `page` echoes the validated applied page.
- `pageSize` echoes the validated applied page size.
- Empty category and empty filtered-result sets return 200 with `items: []`.
- Out-of-stock items include `inStock=false` and omit `price`.
- Stable ordering uses a Guid tie-breaker and prevents duplicate/missing items during sequential page traversal.

**The API may rely on**

- `categoryId` is a valid Guid.
- `page` is an integer from 1 through `totalPages`, or it is omitted to apply the default 1.
- `pageSize` is an integer from 1 through 100, or it is omitted to apply the default 20.
- `sort` is one of the approved enum values or omitted.
- `inStockOnly` is a valid boolean or omitted.

**Data-access invariant**

- One repository query joined to the category supplies category metadata and the product page; the API must not perform category lookup and product lookup as separate N+1 operations.

## Product Detail

| Endpoint | Method | Path | Auth | Request | Response | Errors |
|---|---|---|---|---|---|---|
| Product detail | GET | `/api/v1/products/{productId}` | Public read; no authentication or customer role is specified. | `productId` Guid path parameter; no query parameters or request body. | `200 OK` with one flat product-detail object. No gallery, nesting, or related collections. | `400` malformed/missing Guid; `404` valid Guid not found. Both use `{ "error": { "code": "STRING", "message": "STRING" } }`. |

### Path Parameters

| Field | Type | Required | Nullable | Notes |
|---|---|---|---|---|
| `productId` | Guid string | Yes | No | Malformed or missing value returns 400. A valid Guid with no matching product returns 404. |

### Success Response

Example:

```json
{
  "id": "d56b2d8e-0a8e-43c7-b07f-bc10baf3bde9",
  "categoryId": "7d0c9c9f-0f3a-4a7d-a7d8-9d7fb67b1e22",
  "categoryName": "Kids Wear",
  "name": "Printed Cotton T-Shirt",
  "description": "Lorem Ipsum",
  "image": "https://cdn.example.com/categories/kids-wear.jpg",
  "price": 799.5,
  "compareAtPrice": 999,
  "currency": "INR",
  "discountText": "20% OFF",
  "discountPercent": 20,
  "inStock": true,
  "rating": 4.3,
  "reviewCount": 128,
  "brand": "Kartly",
  "colors": ["Blue", "Black"],
  "sizes": ["S", "M", "L"]
}
```

### Response Schema

| Field | Type | Required | Nullable | Notes |
|---|---|---|---|---|
| `id` | Guid string | Yes | No | Stable product identifier. |
| `categoryId` | Guid string | Yes | No | Product's category identifier; kept for listing/back-navigation context. |
| `categoryName` | string | Yes | No | Category name joined by the repository. It is on this response so the FE can render `Category Name / Product Name` without a second category call. |
| `name` | string | Yes | No | Prominent product name. |
| `description` | string | Yes | No | Required detail text; existing seeded rows use Lorem Ipsum placeholder text. |
| `image` | string | Yes | No | Supplied absolute URL, used as stored; in dev may reuse the category image URL. |
| `price` | number | Yes | No | Numeric price supplied by the catalog. |
| `compareAtPrice` | number | No | No | Optional original/comparison price; omit when absent. |
| `currency` | string | Yes | No | ISO-style currency code; expected value `INR`. |
| `discountText` | string | No | No | Optional backend display text; omit when absent and never calculated by the FE. |
| `discountPercent` | integer | No | No | Optional backend percentage; omit when absent and never calculated by the FE. |
| `inStock` | boolean | Yes | No | `true` renders "In stock"; `false` renders "Out of stock". |
| `rating` | number | No | No | Optional numeric rating; omit when absent. |
| `reviewCount` | integer | No | No | Optional numeric review count; omit when absent; no review rows or text are returned. |
| `brand` | string | No | No | Optional brand name; omit when absent. |
| `colors` | array of strings | Yes | No | Never `null`; return `[]` when no colour values are supplied. |
| `sizes` | array of strings | Yes | No | Never `null`; return `[]` when no size values are supplied. |

### Serialization Rules

- Optional scalars `compareAtPrice`, `discountText`, `discountPercent`, `rating`, `reviewCount`, and `brand` are omitted when absent; they are not serialized as `null`.
- `colors` and `sizes` are [] for no options. They are never omitted or `null`.
- The success body is exactly one flat product object. It contains no gallery, nested category, nested variants, or related collections.
- The image is returned as stored. The FE may render it as-is and may apply a one-line/configuration prefix swap for a future CDN migration.
- The API maps DTO fields and never serializes the persistence entity or database-only fields.

### Errors

| Status | When | Body |
|---|---|---|
| 400 | `productId` is missing or malformed | `{ "error": { "code": "INVALID_PRODUCT_ID", "message": "STRING" } }` |
| 404 | `productId` is a valid Guid but no product exists | `{ "error": { "code": "PRODUCT_NOT_FOUND", "message": "STRING" } }` |

No error response contains database details, stack traces, or a success-shaped product fallback.

### Contracts and Invariants

**The FE may rely on**

- 200 always contains one flat product object.
- Optional scalar fields are omitted, not `null`.
- `colors` and `sizes` are arrays and never `null`.
- `categoryName` and `name` are sufficient for the exact breadcrumb text `Category Name / Product Name`.
- A 400 or 404 can be handled as invalid/not-found; a network/server failure can show retry.

**The API may rely on**

- `productId` is a valid Guid for repository lookup after controller/route validation.
- One `Product` row corresponds to one response and category name join.
- No gallery or related collection lookup is required.

**Data-access invariant**

- The repository retrieves the product and joins `Category.name` in one bounded query. It performs no per-field or per-option queries and maps the result to `ProductResponseDto` only.

## Login

The login endpoint verifies existing-user credentials and returns a public user profile. This endpoint is anonymous by design and does not issue a token or create a backend session. The brief spells the path as `/api/v1/auth/Login`; the canonical path below uses lowercase to follow the repository's route naming convention.

| Endpoint | Method | Path | Auth | Request | Response | Errors |
|---|---|---|---|---|---|---|
| Existing-user login | POST | `/api/v1/auth/login` | No authentication; this is the credential-verification endpoint. | JSON body `{ "email": "STRING", "password": "STRING" }`. Both fields are required; malformed email shape or missing fields return 400. | `200 OK` with `{ "userId": "GUID", "name": "STRING", "email": "STRING" }`. Password, password hash, and token are never returned. | `400` malformed input; `401` generic invalid credentials. Both use `{ "error": { "code": "STRING", "message": "STRING" } }`. |

### Request Shape

| Field | Type | Required | Nullable | Notes |
|---|---|---|---|---|
| `email` | string | Yes | No | Must have a valid email shape. |
| `password` | string | Yes | No | Submitted credential; never logged or returned. |

### Success Response Shape

| Field | Type | Required | Nullable | Notes |
|---|---|---|---|---|
| `userId` | Guid string | Yes | No | Existing user's UUID. |
| `name` | string | Yes | No | User's public display name. |
| `email` | string | Yes | No | User's email. |

### Errors

| Status | When | Body / invariant |
|---|---|---|
| 400 | Missing email/password or email is not a valid email shape. Credential lookup is not performed. | `{ "error": { "code": "INVALID_REQUEST", "message": "STRING" } }` |
| 401 | Email is unknown or password does not match. Both cases return the same status, code, and generic message; neither reveals which credential was incorrect. | `{ "error": { "code": "INVALID_CREDENTIALS", "message": "STRING" } }` |

The endpoint returns no user data for rejected credentials. Unexpected server errors use the repository's existing global error handling; no additional login-specific error contract is introduced here.

### Frontend Session Boundary

The successful response is persisted by the FE as `{ userId, name, email }` in local storage. This is not a backend session and does not authorize requests. No token, refresh operation, or authenticated endpoint is part of this login contract.

## Add to Bag and Bag Review — Option B (Prior Proposal; Not Active for Current Build)

> **Status:** The current Login brief says the bag is FE-only. The Option B bag endpoints and persistence design below are retained for traceability of the earlier Add to Bag proposal and are not active endpoints for this build. Align the Add to Bag source story before implementation.

Authenticated customers use the BE-persisted bag API. Guest bags remain FE-only; guests do not call either endpoint. Both endpoints require a valid JWT bearer token with the `customer` role. The customer identity is taken from the validated token, never from request JSON.

| Method | Path | Body | Response | Errors |
|---|---|---|---|---|
| POST | `/api/v1/bag/items` | Required `productId: Guid`; optional `selectedColour: string` and `selectedSize: string`. `quantity` is not accepted; each successful request adds one unit. | `201 Created` with `BagLineDto` for a new line; `200 OK` with the updated `BagLineDto` when the same product and option combination already exists and its quantity is incremented. | `400` malformed product id, missing required option, or an option value not supplied by the product; `401` missing/invalid token; `403` token lacks `customer` role; `404` valid product id not found. |
| GET | `/api/v1/bag` | None. | `200 OK` with `BagResponseDto`; empty bags return `items: []`, `itemCount: 0`, `totalPrice: 0`, and `currency: "INR"`. | `401` missing/invalid token; `403` token lacks `customer` role; `500` unexpected persistence failure. |

### POST Request

```json
{
  "productId": "d56b2d8e-0a8e-43c7-b07f-bc10baf3bde9",
  "selectedColour": "Blue",
  "selectedSize": "M"
}
```

`selectedColour` and `selectedSize` are omitted when not selected; they are never sent as `null`. The service derives the authenticated customer UUID from the token. No guest identifier or client-supplied customer id is accepted.

### BagLineDto

| Field | Type | Required | Nullable | Notes |
|---|---|---|---|---|
| `id` | Guid string | Yes | No | Bag-line identifier. |
| `productId` | Guid string | Yes | No | Existing product identifier. |
| `name` | string | Yes | No | Current product name from `products`. |
| `image` | string | Yes | No | Current absolute product image URL from `products.image_url`. |
| `price` | number | Yes | No | Current product price. |
| `currency` | string | Yes | No | Current product currency; seeded catalogue uses `INR`. |
| `selectedColour` | string | No | No | Omitted if no colour is selected. |
| `selectedSize` | string | No | No | Omitted if no size is selected. |
| `quantity` | integer | Yes | No | Positive quantity; each add request increases by one. |
| `addedAt` | ISO-8601 UTC timestamp | Yes | No | Maps to the bag line's `created_at`; incrementing quantity does not reset it. |

Example:

```json
{
  "id": "47b1bbd0-76ad-4ca0-9976-75b59873bfe2",
  "productId": "d56b2d8e-0a8e-43c7-b07f-bc10baf3bde9",
  "name": "Printed Cotton T-Shirt",
  "image": "https://cdn.example.com/products/d56b2d8e.jpg",
  "price": 799.5,
  "currency": "INR",
  "selectedColour": "Blue",
  "selectedSize": "M",
  "quantity": 1,
  "addedAt": "2026-12-16T12:00:00Z"
}
```

### BagResponseDto

| Field | Type | Required | Nullable | Notes |
|---|---|---|---|---|
| `items` | array of `BagLineDto` | Yes | No | Always an array and never `null`. |
| `itemCount` | integer | Yes | No | Sum of all line quantities; not add-button click count. |
| `totalPrice` | number | Yes | No | Sum of current product price multiplied by line quantity. No tax, shipping, coupon, or fee calculation. |
| `currency` | string | Yes | No | `INR` for the current seeded catalogue. |

Example:

```json
{
  "items": [
    {
      "id": "47b1bbd0-76ad-4ca0-9976-75b59873bfe2",
      "productId": "d56b2d8e-0a8e-43c7-b07f-bc10baf3bde9",
      "name": "Printed Cotton T-Shirt",
      "image": "https://cdn.example.com/products/d56b2d8e.jpg",
      "price": 799.5,
      "currency": "INR",
      "selectedColour": "Blue",
      "selectedSize": "M",
      "quantity": 1,
      "addedAt": "2026-12-16T12:00:00Z"
    }
  ],
  "itemCount": 1,
  "totalPrice": 799.5,
  "currency": "INR"
}
```

### Server-Side Option Validation

`POST /api/v1/bag/items` re-reads the product and its category and enforces the product-specific option rule; FE validation is not trusted as a substitute.

| Product option data | Required request selection |
|---|---|
| Non-empty `colors[]` | `selectedColour` must be supplied and match a product colour. |
| Apparel `sizes[]` non-empty and not exactly `["One Size"]` | `selectedSize` must be supplied and match a product size. |
| Non-apparel product | No size selection is required or accepted as a size group; `["One Size"]` is a placeholder. |
| No applicable option groups | No option selection is required. |

Apparel products may require size only or both size and colour; the catalogue invariant prohibits apparel colour-only products. No product rows are added by the seed variation. A rejected add does not change bag quantity.

### Persistence, Query, and Error Invariants

- Guest bags are persisted only in FE local storage; neither endpoint accepts unauthenticated access.
- Authenticated bag lines are keyed to the customer UUID from JWT identity. A customer can read or mutate only their own lines.
- `GET /api/v1/bag` retrieves line fields, joined product fields, `itemCount`, and `totalPrice` in one database round trip; it performs no N+1 queries.
- The response uses current product name, image, price, and currency. No catalog display fields are duplicated in `bag_items`.
- Optional selected option fields are omitted when absent; response arrays are always `[]` for an empty bag.
- Errors use `{ "error": { "code": "STRING", "message": "STRING" } }` and never expose database details or stack traces.
- No DELETE, quantity-edit, order, checkout-payment, address, shipping, tax, or coupon endpoint is defined in this feature.

The precise grouping behavior for a different selected variant of an already-added product remains an open product decision; the contract does establish quantity increment for an identical product and option combination. Guest-to-account merge behavior and the account identity mapping are handled by the login story.
