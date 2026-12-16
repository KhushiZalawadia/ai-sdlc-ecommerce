# Kartly Header and Footer API Contract

No API contract is required for the header or footer in this iteration. This no-endpoint statement applies to header/footer only: their content is static, is rendered by the client, and requires no server data or state. Footer text items, app badges, and social icons have no destinations and do not navigate.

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
