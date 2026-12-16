# Kartly Header and Footer

## Scope

This iteration defines the static Kartly header and footer rendered on the website. Both are client-side UI components mounted by the landing page. They display the content specified by the user stories and do not load content from an API or provide navigation behavior.

## Components

| Component | Responsibility | Interactions |
|---|---|---|
| `LandingPage` | Provide the page context and mount the header and footer. | Renders `KartlyHeader` and `KartlyFooter`; makes no API requests for either component. |
| `KartlyHeader` | Render the static brand, category, search, and shopping-tool placeholders defined by the header story. | Mounted by `LandingPage`; placeholders do not navigate or call an API. |
| `KartlyFooter` | Render the static shopping and useful-link labels, customer policies, app badges, social icons, guarantee and return notices, popular searches, and bottom notices defined by the footer story. Adapt the layout to desktop, tablet, and mobile screen sizes. | Mounted by `LandingPage`; footer text items, app badges, and social icons have no destinations and do not navigate or call an API. |

## Data Model

There is no persisted data model for these components. Header and footer content is static presentation content; there are no entities, database tables, relationships, or server-side state. Consequently, PostgreSQL keys, timestamps, and persistence constraints do not apply.

Footer content includes the labels and notices specified in the story, including the online shopping and useful links groups, customer policies, app-store badges, social icons, the original-product and 14-day-return notices, popular-search items, contact notice, copyright notice, and company attribution. These are rendered without attaching destinations to the footer items. Social icons should visually match the design reference and follow the website's established icon conventions.

## Traceability

| Scenario | Component | Endpoint |
|---|---|---|
| `Kartly header placeholders — View the header placeholder layout` | `KartlyHeader` | None — static UI; no API endpoint is required. |
| `Website footer — View footer information` | `KartlyFooter` | None — static UI; no API endpoint is required. |
| `Website footer — Footer items do not navigate` | `KartlyFooter` | None — static UI; no API endpoint is required. |
| `Website footer — View the footer on different device sizes` | `KartlyFooter` | None — static UI; no API endpoint is required. |

## Main Flow

```mermaid
flowchart LR
    Visitor --> LandingPage
    LandingPage --> KartlyHeader
    LandingPage --> KartlyFooter
    KartlyHeader --> HeaderContent["Static header placeholders"]
    KartlyFooter --> FooterContent["Static footer content"]
    KartlyHeader -. "no API calls" .-> NoAPI["No backend endpoint"]
    KartlyFooter -. "no API calls" .-> NoAPI
    LandingPage --> ShopByCategorySection
    ShopByCategorySection --> CategoryGrid
    CategoryGrid --> CategoryCard
    CategoryGrid --> CategoryLoadingSkeleton
    CategoryGrid --> CategoryEmptyState
    ShopByCategorySection --> CategoryService
    CategoryService --> CategoryController
    CategoryController --> CategoryRepository
    CategoryRepository --> CategoryEntity
```

## Shop by Category

The Shop by Category feature is a standalone section component mounted by `LandingPage`. The section is titled `SHOP BY CATEGORY`, owns the loading, success, empty, and failure presentation states, and does not provide card or `SHOP NOW` navigation.

### Components

| Component | Responsibility | Interactions |
|---|---|---|
| `ShopByCategorySection` | Standalone landing-page section; renders the title and selects the loading, category-grid, or empty/failure presentation state. | Mounted by `LandingPage`; requests categories through `CategoryService`; renders `CategoryGrid`, `CategoryLoadingSkeleton`, or `CategoryEmptyState`. |
| `CategoryGrid` | Reflow category cards in a responsive layout, reducing card count or card dimensions at smaller viewports and preventing horizontal overflow or clipping. | Receives the loaded category list from `ShopByCategorySection`; renders `CategoryCard` for each item. |
| `CategoryCard` | Render the backend-supplied image, category name, optional discount text, and `SHOP NOW` action. | Receives one category item from `CategoryGrid`; category-card selection and `SHOP NOW` remain non-navigating. |
| `CategoryLoadingSkeleton` | Render shimmer or pulse skeleton cards while category data is loading and preserve the category-card area. | Rendered in the card area by `ShopByCategorySection`; has no API interaction. |
| `CategoryEmptyState` | Replace the category-card area for a fetch failure or a successful empty list while preserving the card area; retain the section title and center `No Data to load. Please try again later.` | Rendered by `ShopByCategorySection`; has no navigation or API interaction. |
| `CategoryService` | Own client-side category fetching and loading/error/empty state handling for the section. | Calls `GET /api/v1/categories`; passes successful category data to `ShopByCategorySection`. |
| `CategoryController` | Expose the category-list REST operation and return the API response contract. | Receives `GET /api/v1/categories` and delegates to `CategoryService`. |
| `CategoryRepository` | Encapsulate EF Core access to category persistence. | Reads `Category` entities for `CategoryController` through the service layer. |

### Data Model

The category list is server-driven. The API response is a list of category DTO objects with required `name` and `image` fields and an optional string `discount`. The backend supplies both the category name and display text for `discount`; the client does not derive or calculate discount values.

The persisted entity is `Category`, mapped to the PostgreSQL table `categories`:

| Entity/Table | Column | Type/Constraint | Relationship |
|---|---|---|---|
| `Category` / `categories` | `id` | UUID, primary key | No relationships are specified. |
| `Category` / `categories` | `name` | Required string; non-empty and unique | No relationship. |
| `Category` / `categories` | `image_url` | Required string; non-empty image reference | No relationship. |
| `Category` / `categories` | `discount_text` | Nullable string; backend display text only | No relationship. |
| `Category` / `categories` | `created_at` | UTC timestamp, required | No relationship. |
| `Category` / `categories` | `updated_at` | UTC timestamp, required | No relationship. |

No relationships to products or navigation destinations are established by the story. Category ordering is not stated; the API may return any order unless ordering is clarified. Authentication and authorization are not stated by the story. The conventional public read assumption is marked as an ambiguity in the API contract.

The category names exposed by this feature are limited to the story source of truth: `Kids Wear`, `Men's Footwear`, `Women's Footwear`, `Bags, Belts & Wallets`, `Office Wear`, `Men's Ethnic Wear`, `Home Decor`, `Handbags`, `Headphones & Speakers`, `Jewellery`, `Size-Inclusive Styles`, `Inclusive Styles`, `Ethnic Wear`, `Casual Wear`, `Men's Activewear`, `Women's Activewear`, `Western Wear`, `Sportswear`, `Loungewear`, `Watches`, `Grooming`, and `Beauty & Makeup`.

### Traceability

| Scenario | Component | Endpoint |
|---|---|---|
| `Shop by Category — View category cards` | `CategoryGrid` | `GET /api/v1/categories` |
| `Shop by Category — Show a discount badge when a discount is supplied` | `CategoryCard` | `GET /api/v1/categories` |
| `Shop by Category — Omit a discount badge when no discount is supplied` | `CategoryCard` | `GET /api/v1/categories` |
| `Shop by Category — Select a category card without navigation` | `CategoryCard` | `GET /api/v1/categories` |
| `Shop by Category — Select SHOP NOW without navigation` | `CategoryCard` | `GET /api/v1/categories` |
| `Shop by Category — Show loading placeholders` | `CategoryLoadingSkeleton` | `GET /api/v1/categories` |
| `Shop by Category — Show an empty state when category fetching fails` | `CategoryEmptyState` | `GET /api/v1/categories` |
| `Shop by Category — Show an empty state when no categories are returned` | `CategoryEmptyState` | `GET /api/v1/categories` |
| `Shop by Category — Fit category cards across viewport sizes` | `CategoryGrid` | `GET /api/v1/categories` |

## Category Product Listing

### Capability Summary

The category product-listing capability adds a dedicated React route that opens after a customer selects a category, resolves the category name to its Guid, and retrieves a paginated, sortable product page from the .NET API. Products are rendered as cards with product imagery and merchandising information; loading, empty, not-found, validation, and failure states are presented without stale data.

### Scope

**In scope**

- Navigate from a category selection to a dedicated product-listing route.
- Resolve a URL-safe category name to a category record and category Guid.
- Fetch products for the selected category from the public REST endpoint.
- Render image, brand, name, and price; grey and disable out-of-stock cards and show "OUT OF STOCK" instead of price.
- Render grey animated product-card skeletons during loading.
- Render "No products found" for an existing category with no products.
- Render broken-image fallbacks, retryable error states, and not-found states.
- Support page, page size, sorting, and in-stock-only filtering.
- Back navigation to the category grid.
- Preserve deterministic pagination and stable ordering.

**Out of scope**

- Product detail pages or add-to-cart behavior.
- Checkout or customer account functionality.
- Authentication, authorization, and customer roles for this public read endpoint.
- Admin product management.
- Search across multiple categories.
- Real-time inventory or live stock updates.
- `discountText`, `compareAtPrice`, `discountPercent`, ratings, reviews, colors, sizes, or their presentation on the initial card, unless returned and surfaced by a later approved feature.

### Assumptions

- The existing `/api/v1/categories` response supplies the category Guid and name needed for route resolution.
- The route identifies a category by readable name only, such as `/category/kids-wear/products`.
- Duplicate category names are disambiguated using the category record selected from the category grid and its Guid.
- No authentication is required; this endpoint follows the public-read convention of `/api/v1/categories`.
- Product images may be absolute URLs and can be replaced by a CDN through centralized configuration.
- Prices are numeric and the FE formats them in rupees with up to two decimal places.
- Out-of-stock products remain in results unless `inStockOnly=true`.
- The API returns `currency="INR"`; product cards display the Kartly rupee presentation defined by the FE.

### Non-Functional Needs

- Initial product-page content should be usable within 2 seconds for a warm category and normal network conditions.
- Category and product requests should use request cancellation when the route or filter changes.
- Product cards should lazy-load images below the top of the viewport and reserve image dimensions to prevent layout shift.
- API responses and static card assets should use cache headers appropriate to their volatility; category and product metadata may use short-lived caching, while stock and price should not be cached longer than the product freshness policy.
- The listing should reflow without horizontal overflow across supported desktop, tablet, and mobile viewports.
- Retry and route changes must not show stale products from a previous category or page.
- Card image fallbacks must fail locally per card and must not affect other cards.

### Components

| Component | Responsibility | Interactions |
|---|---|---|
| `CategoryProductPage` | Own route state, category resolution, loading/empty/error/not-found presentation, pagination, and card rendering. | Mounted by the React router; reads category data and calls `useGetCategoryProductsQuery`; renders `ProductCardGrid`, `ProductCardSkeleton`, and `ProductPageErrorState`. |
| `ProductCardGrid` | Render product cards in a responsive layout and isolate each card's image fallback. | Receives `items[]` from `CategoryProductPage`; renders `ProductCard`. |
| `ProductCard` | Render image, brand, name, price or out-of-stock state, and optional display fields. | Receives one product DTO; applies broken-image fallback and greyout/disable behavior for `inStock=false`. |
| `ProductCardSkeleton` | Render grey animated card placeholders while product data is loading. | Rendered by `CategoryProductPage`; no API interaction. |
| `ProductPageErrorState` | Render retry, invalid-request, and not-found states. | Receives error state and retry callback from `CategoryProductPage`; does not render stale products. |
| `CategoryProductService` | Own category product query parameters and response-state mapping in the FE API layer. | Calls `GET /api/v1/categories/{categoryId}/products` through `/api` and Vite proxy. |
| `ProductCatalogService` | Implement category existence checks and product-list application workflows. | Receives validated category and pagination input from `ProductsController`; delegates persistence to `ProductCatalogRepository`. |
| `ProductsController` | Expose the category-product REST operation and return HTTP/JSON responses. | Receives `GET /api/v1/categories/{categoryId}/products`; delegates to `ProductCatalogService`. |
| `ProductCatalogRepository` | Encapsulate EF Core reads for category and product listing data. | Executes one joined category/product query; reads `Category` and `Product` entities. |

### Data Model

The listing uses `Category` and `Product` entities. `Product.category_id` is a required foreign key to `categories.id`. Product fields needed by this card contract include identity, merchandising name and image, numeric price, stock status, and optional display and enrichment fields.

| Entity/Table | Column | PostgreSQL type | Nullability | Constraint/Relationship |
|---|---|---|---|---|
| `Category` / `categories` | `id` | UUID | NOT NULL | Primary key |
| `Category` / `categories` | `name` | VARCHAR | NOT NULL | Unique only if enforced as a product route constraint |
| `Product` / `products` | `id` | UUID | NOT NULL | Primary key |
| `Product` / `products` | `category_id` | UUID | NOT NULL | Foreign key to `categories.id` |
| `Product` / `products` | `name` | VARCHAR | NOT NULL | Product display name |
| `Product` / `products` | `brand` | VARCHAR | NULL | Optional display field |
| `Product` / `products` | `image_url` | TEXT | NOT NULL | Absolute image URL in the API response |
| `Product` / `products` | `price` | NUMERIC | NULL | NULL only when `in_stock=false`; numeric price |
| `Product` / `products` | `compare_at_price` | NUMERIC | NULL | Optional; omitted by the API response when absent |
| `Product` / `products` | `discount_text` | VARCHAR | NULL | Optional display text |
| `Product` / `products` | `discount_percent` | INTEGER | NULL | Optional; omit when absent |
| `Product` / `products` | `currency` | VARCHAR | NOT NULL | Default `INR` |
| `Product` / `products` | `in_stock` | BOOLEAN | NOT NULL | Default false or true per seed policy |
| `Product` / `products` | `rating` | NUMERIC | NULL | Optional rating value |
| `Product` / `products` | `review_count` | INTEGER | NULL | Optional; omit when absent |
| `Product` / `products` | `colors` | JSONB | NULL | Optional array; API returns [] if persisted as absent |
| `Product` / `products` | `sizes` | JSONB | NULL | Optional array; API returns [] if persisted as absent |
| `Product` / `products` | `created_at` | TIMESTAMPTZ | NOT NULL | UTC creation timestamp |
| `Product` / `products` | `updated_at` | TIMESTAMPTZ | NOT NULL | UTC update timestamp |

Required indexes:

| Index | Purpose |
|---|---|
| `idx_products_category_id_id` | Cover category listing with the Guid tie-breaker. |
| `idx_products_category_id_price_id` | Support `price_asc` and `price_desc` with stable `id` tie-breaking. |
| `idx_products_category_id_created_at_id` | Support `newest` with stable `id` tie-breaking. |
| `idx_products_category_id_popularity_id` | Support `popular` when the repository ranking key is available. |

Popularity and rank are not specified as persisted product columns in this story; a `popular` implementation requires an owner-approved metric before code is added.

### Sequence Flows

**Success**

1. Customer selects a category card or `SHOP NOW`.
2. React updates to `/category/{categoryName}/products` using a URL-safe name.
3. `CategoryProductPage` resolves the name against loaded category data and obtains the category Guid.
4. `CategoryProductPage` calls `useGetCategoryProductsQuery` through `/api`.
5. Vite proxy forwards the request to the .NET API.
6. `ProductsController` validates `categoryId`, `page`, `pageSize`, `sort`, and `inStockOnly`.
7. `ProductCatalogService` delegates to `ProductCatalogRepository`.
8. `ProductCatalogRepository` performs one category-linked product query and returns category metadata plus the paged slice.
9. The API returns the 200 envelope and FE renders `ProductCardGrid`.

**Empty**

1. A category exists and the repository returns no matching products.
2. The API returns 200 with `items: []`, `totalCount: 0`, and `totalPages: 0`.
3. The FE renders "No products found" and no pagination controls.

**Not found**

1. The category name cannot be resolved or the category Guid does not exist.
2. The FE renders not-found and does not call the product endpoint for an unresolved name.
3. If the API receives a valid but unknown Guid, it returns 404.

**Validation and error**

1. Malformed query input or an invalid category Guid is rejected by validation as 400.
2. The FE renders an invalid-request state without stale data or raw technical details.
3. Network, timeout, or repository failures display an error state with retry.
4. Retry repeats the same category, page, page size, sort, and stock filter.

### Traceability

| Scenario | Component | Endpoint |
|---|---|---|
| `Category Product Listing 1 — Open the category product page` | `CategoryProductPage` | `GET /api/v1/categories/{categoryId}/products` |
| `Category Product Listing 2 — Render product cards` | `ProductCard` | `GET /api/v1/categories/{categoryId}/products` |
| `Category Product Listing 3 — Show a loading state` | `ProductCardSkeleton` | `GET /api/v1/categories/{categoryId}/products` |
| `Category Product Listing 4 — Show an empty state` | `CategoryProductPage` | `GET /api/v1/categories/{categoryId}/products` |
| `Category Product Listing 5 — Show an error state` | `ProductPageErrorState` | `GET /api/v1/categories/{categoryId}/products` |
| `Category Product Listing 6 — Paginate products` | `CategoryProductPage` | `GET /api/v1/categories/{categoryId}/products` |
| `Category Product Listing 7 — Provide a broken-image fallback` | `ProductCard` | `GET /api/v1/categories/{categoryId}/products` |
| `Category Product Listing 8 — Navigate back to the category grid` | `CategoryProductPage` | None — client-side route behavior |

### Main Flow

```mermaid
flowchart LR
    Visitor --> CategoryCard
    CategoryCard --> CategoryProductPage
    CategoryProductPage --> CategoryProductService
    CategoryProductService --> ViteProxy["Vite /api Proxy"]
    ViteProxy --> ProductsController
    ProductsController --> ProductCatalogService
    ProductCatalogService --> ProductCatalogRepository
    ProductCatalogRepository --> Postgres["Postgres categories/products"]
    Postgres --> ProductCatalogRepository
    ProductCatalogRepository --> ProductCatalogService
    ProductCatalogService --> ProductsController
    ProductsController --> CategoryProductService
    CategoryProductService --> CategoryProductPage
    CategoryProductPage --> ProductCardGrid
    ProductCardGrid --> ProductCard
    CategoryProductPage --> ProductCardSkeleton
    CategoryProductPage --> ProductPageErrorState
```

### FE Architecture Notes

| Concern | Architecture decision |
|---|---|
| Route | Use `/category/:categoryName/products` for the readable category name. The route is resolved against the category list and a valid category Guid is used for the API call. |
| Card component | `src/components/ShopByCategory/ProductCard/ProductCard.tsx` is the proposed location for the product card; exact repository naming may follow existing frontend conventions. |
| Card grid and page | `CategoryProductPage` owns the route and listing state; `ProductCardGrid` renders the responsive grid. |
| Query hook | `useGetCategoryProductsQuery.ts` lives in `frontend/src/hooks/` and calls `CategoryProductService` for `GET /api/v1/categories/{categoryId}/products`. |
| API transport | The existing Axios/Vite setup calls `/api`, and Vite forwards it to the backend as configured. |
| Product images | Store absolute image URLs in API responses and FE data. Resolve one CDN/base-image prefix through a centralized image configuration rather than repeating it in components. |
| Broken images | `ProductCard` handles a per-card load failure by replacing that card image with a grey no-image or skeleton placeholder. |
| Out-of-stock cards | `inStock=false` applies a grey visual state, disables normal card selection, and renders red "OUT OF STOCK" text instead of `price`. |
| Pagination | Echoed API metadata controls page and page-size UI state; the FE does not derive missing totals. |

### Open Questions

- Is the URL category name guaranteed unique? If names may duplicate, should the route include a slug plus Guid or should duplicate records remain indistinguishable from a direct link?
- Which sort behavior is the `default` enum value: newest, descending popularity, or another approved ranking? The previous direction `sort=desc` is retained as an explicit descending-price sort rather than a default popularity rule.
- Which field or indexed ranking table supplies `popular`? The API must not implement it until the owner approves a metric.
- What is the maximum acceptable image and API cache lifetime for price and inventory freshness?
- What exact FE fallback asset or "Rs" formatting wrapper should be used for prices and unavailable images?

## Product Detail Page

### Capability Summary

The Product Detail Page capability adds a dedicated customer route for a selected product Guid. A card or direct link routes to the detail page, where the React client fetches one flat product DTO and renders the approved breadcrumb, image and merchandising information, stock and option chips, description, and disabled/non-functional controls. The implementation reuses the existing category, product, image, and listing behavior and adds no product records.

### Scope

**In scope**

- Open details from a listing card or a direct URL.
- Fetch exactly one product and its category name.
- Render the approved detail sections and loading, retry, not-found, and image-fallback states.
- Keep `categoryId` in the route for back-navigation context.
- Return to the category listing through an explicit back action or browser history.

**Out of scope**

- Multiple-image galleries, size charts, pincode delivery, offers and offer terms, payment or return information, review text or review lists, product code, seller/supplier information, and specification rows.
- Add-to-Bag behavior and a functional Wishlist.
- Review creation, inventory mutation, checkout, or authentication changes.
- New product rows or duplicate seed data.

### Assumptions

- Product detail requests are public reads, consistent with the existing public category and product-list reads.
- `categoryId` remains a route context and comes from the selected/listed product or direct-link route.
- `categoryName` is supplied by the API on the detail response so the breadcrumb does not require a category request.
- In development, a product image may equal its parent category image URL; the FE uses the absolute URL as supplied.
- Optional scalar fields are omitted by JSON serialization, and `colors`/`sizes` are always arrays.
- The existing `product-placeholder.svg` asset is the established image fallback unless the repository already defines a more specific detail fallback.

### Non-Functional Needs

- **Load target:** render a usable detail state within 2 seconds under warm conditions and normal network latency.
- **Image lazy-load:** lazy-load the single detail image and reserve its layout area to prevent text or controls shifting.
- **Back-nav caching:** retain route-level and listing cache/context so browser and explicit back navigation return to the prior category listing without stale detail state; request cancellation prevents an old product response replacing the current route.
- The FE should not show a previous product while loading a newly selected product.
- Retry should repeat the same `productId` and must not present stale or failed data as success.
- The API should complete the detail lookup in one bounded database query and avoid N+1 reads.

### Components

| Component | Responsibility | Interactions |
|---|---|---|
| `ProductDetailPage` | Own route parameters and loading, success, retry, malformed-link, not-found, and image-fallback presentation. | Reads `/category/:categoryId/product/:productId`, calls `ProductDetailService`, renders breadcrumb and detail sections. |
| `ProductDetailService` | Own the FE detail query and error-state mapping. | Calls `GET /api/v1/products/{productId}` through `/api` and the Vite proxy. |
| `ProductImage` | Render the supplied absolute image and preserve layout on load failure. | Receives `image`; substitutes the established fallback on `onError`. |
| `ProductDetailOptions` | Render supplied colour and size chips and one selected option per group. | Receives `colors[]` and `sizes[]`; does not invent values or show empty groups. |
| `ProductsController` | Expose the product-detail REST operation and standard HTTP error responses. | Receives `GET /api/v1/products/{productId}` and delegates to `ProductCatalogService`. |
| `ProductCatalogService` | Implement the product-detail application workflow. | Validates the resolved Guid workflow and delegates to `ProductCatalogRepository`; maps persistence data to a DTO. |
| `ProductCatalogRepository` | Retrieve one product and category name without N+1 queries. | Executes one product/category joined read for `ProductCatalogService`. |
| `ProductResponseDto` | Represent the public flat product-detail contract. | Created by the API and serialized with optional scalar omission and arrays never null. |

### Data Model

The detail capability makes **one schema change**:

```sql
ALTER TABLE products ADD COLUMN description text NOT NULL DEFAULT '';
```

One update fills the description of the 440 existing seeded rows:

```sql
UPDATE products
SET description = 'Lorem Ipsum';
```

No product rows are inserted or deleted. `Product` remains related to `Category` through `products.category_id -> categories.id`.

| Entity/Table | Column read for detail | PostgreSQL type | Notes |
|---|---|---|---|
| `Product` / `products` | `id` | UUID | Required primary key and route identifier. |
| `Product` / `products` | `category_id` | UUID | Required foreign key; response `categoryId`. |
| `Product` / `products` | `name` | VARCHAR/TEXT | Required response `name`. |
| `Product` / `products` | `description` | TEXT | Required, non-null; empty string default; response `description`. |
| `Product` / `products` | `brand` | VARCHAR/TEXT | Nullable; optional response `brand`. |
| `Product` / `products` | `image_url` | TEXT | Required response as `image`; supplied absolute URL used as-is. |
| `Product` / `products` | `price` | NUMERIC | Required; numeric detail price; `inStock` communicates stock availability. |
| `Product` / `products` | `compare_at_price` | NUMERIC | Nullable; optional response `compareAtPrice`. |
| `Product` / `products` | `currency` | VARCHAR | Required response `currency`. |
| `Product` / `products` | `discount_text` | VARCHAR/TEXT | Nullable; optional response `discountText`. |
| `Product` / `products` | `discount_percent` | INTEGER | Nullable; optional response `discountPercent`. |
| `Product` / `products` | `in_stock` | BOOLEAN | Required response `inStock`. |
| `Product` / `products` | `rating` | NUMERIC | Nullable; optional response `rating`. |
| `Product` / `products` | `review_count` | INTEGER | Nullable; optional response `reviewCount`. |
| `Product` / `products` | `colors` | JSONB/ARRAY | Nullable persisted source; response is `[]` rather than null. |
| `Product` / `products` | `sizes` | JSONB/ARRAY | Nullable persisted source; response is `[]` rather than null. |
| `Category` / `categories` | `id` | UUID | Join key matching `products.category_id`. |
| `Category` / `categories` | `name` | VARCHAR | Required response `categoryName`; enables the breadcrumb without a second FE call. |

The detail endpoint reads no gallery table and no reviews, offers, specifications, or other related collections.

### Sequence Flows

**Success**

1. The customer selects a product card or opens a direct `/category/:categoryId/product/:productId` URL.
2. React changes the route and the detail page clears prior product state.
3. The FE validates `productId` as a Guid; a malformed value shows not-found and sends no API request.
4. The FE calls `GET /api/v1/products/{productId}` through `/api`.
5. Vite proxies the request to the .NET API.
6. `ProductsController` passes the Guid to `ProductCatalogService`.
7. `ProductCatalogRepository` executes one query joining the product to its category and resolves `categoryName`.
8. Postgres returns at most one product row.
9. The API maps that row to `ProductResponseDto` and returns 200.
10. The FE clears loading, stores the response for the current route, and renders the approved sections.

**Loading**

- During the request, the FE renders a skeleton/loading indicator and no previous product details.
- Route or query cancellation prevents an older response from rendering.

**Retry**

- Network or server failure renders an error state with retry and no stale product.
- Retry sends the same `productId` through the same detail-query module.

**Malformed link**

- The FE rejects a malformed Guid before the API call and renders not-found.
- The not-found state provides a category-listing link when `categoryId` is known.

**404**

- A valid unknown Guid reaches the API, which returns standard 404 JSON.
- The FE converts the 404 to not-found and hides raw API details.

**400**

- A missing or malformed route value is rejected; direct FE malformed-link handling prevents the endpoint call.
- If the API receives malformed input, it returns standard 400 JSON without database lookup or database details.

**Back navigation**

- The explicit back action navigates to `/category/{categoryId}/products` (or the repository's established category listing route) and browser back uses the existing history entry.
- Returning does not retain another product's detail state.

### Contracts and Invariants

**The FE may rely on**

- 200 is one flat object; no gallery or nested related collections are present.
- `id`, `categoryId`, `categoryName`, `name`, `description`, `image`, `currency`, and `inStock` are present.
- Optional scalar fields are absent, never `null`.
- `colors` and `sizes` are arrays and never `null`; no values are inferred.
- The FE may render an image as supplied and handle load failure locally.
- Malformed and unknown links show not-found; network/server failures show retryable error.

**The API may rely on**

- `productId` is a required Guid path parameter after route/transport validation.
- The product lookup is bounded to one row; no gallery or review expansion is required.
- The response DTO contains public fields only and no database entity or database-only fields.
- `categoryName` is joined from the product's `category_id`.

**Data-access invariant**

- One repository query joined to `categories` retrieves the product and `categoryName` without per-field or per-item queries.

### Traceability

| Scenario | Component | Endpoint |
|---|---|---|
| `Product Detail Page — Open a product detail page from a listing card` | `ProductDetailPage` | `GET /api/v1/products/{productId}` |
| `Product Detail Page — Open a product detail page from a direct link` | `ProductDetailPage` | `GET /api/v1/products/{productId}` |
| `Product Detail Page — Render the available product details` | `ProductDetailPage` | `GET /api/v1/products/{productId}` |
| `Product Detail Page — Render supplied colour and size options` | `ProductDetailOptions` | `GET /api/v1/products/{productId}` |
| `Product Detail Page — Omit unavailable option groups` | `ProductDetailOptions` | `GET /api/v1/products/{productId}` |
| `Product Detail Page — Show a loading state` | `ProductDetailPage` | `GET /api/v1/products/{productId}` |
| `Product Detail Page — Retry a failed detail request` | `ProductDetailService` | `GET /api/v1/products/{productId}` |
| `Product Detail Page — Handle a malformed product id in the URL` | `ProductDetailPage` | None — FE rejects before request |
| `Product Detail Page — Handle a product that does not exist` | `ProductDetailPage` | `GET /api/v1/products/{productId}` |
| `Product Detail Page — Use a fallback for a broken product image` | `ProductImage` | `GET /api/v1/products/{productId}` |
| `Product Detail Page — Return to the listing using the back action` | `ProductDetailPage` | None — client-side route behavior |
| `Product Detail Page — Use browser back navigation` | `ProductDetailPage` | None — browser history behavior |
| `Product Detail Page — Render the detail-page sections shown in the design` | `ProductDetailPage` | `GET /api/v1/products/{productId}` |
| `Product Detail API — Retrieve an existing product` | `ProductCatalogService` | `GET /api/v1/products/{productId}` |
| `Product Detail API — Add and populate descriptions for the seeded products` | `ProductCatalogRepository` | None — database migration/update |
| `Product Detail API — Reject a malformed product id` | `ProductsController` | `GET /api/v1/products/{productId}` |
| `Product Detail API — Request a product that does not exist` | `ProductCatalogRepository` | `GET /api/v1/products/{productId}` |
| `Product Detail API — Fetch a product without N+1 queries` | `ProductCatalogRepository` | `GET /api/v1/products/{productId}` |

### Main Flow

```mermaid
flowchart LR
    Visitor --> ProductDetailPage
    ProductDetailPage --> ProductDetailService
    ProductDetailService --> ViteProxy["Vite /api Proxy"]
    ViteProxy --> ProductsController
    ProductsController --> ProductCatalogService
    ProductCatalogService --> ProductCatalogRepository
    ProductCatalogRepository --> Postgres["Postgres products/categories"]
    Postgres --> ProductCatalogRepository
    ProductCatalogRepository --> ProductCatalogService
    ProductCatalogService --> ProductResponseDto
    ProductResponseDto --> ProductsController
    ProductsController --> ProductDetailService
    ProductDetailService --> ProductDetailPage
    ProductDetailPage --> ProductDetailOptions
    ProductDetailPage --> ProductImage
```

### FE Architecture Notes

| Concern | Architecture decision |
|---|---|
| Route | `/category/:categoryId/product/:productId`; the category Guid is retained specifically for back-navigation context. |
| Detail page | `frontend/src/pages/ProductDetailPage.tsx` owns route state and approved presentation. |
| Detail query | `frontend/src/hooks/useGetProductDetailQuery.ts` or the existing API-module pattern may call `frontend/src/api/shopByProductApi.ts`; the module exports the detail query and no duplicated fetch logic. |
| API transport | FE calls relative `/api`; Vite proxy forwards `/api/v1/...` to the .NET API. |
| Image | Use `image` absolute URL as-is in development. Centralize the optional CDN prefix swap in the API or image utility so a later change is one-line/configuration rather than component-wide. |
| Cache/back | Preserve listing route/cache and use route history for browser back. Cancel detail requests that no longer match the current product route. |
| Options | Render each supplied array value once as a chip; selecting a chip selects only one option per group. |

### Reuse Note

This iteration adds **no new product rows**. The implementation changes only the products schema by adding the `description` column, performs one update to populate 440 existing descriptions, adds a read-only product-detail endpoint plus a DTO and repository/service/controller wiring, and adds the React detail page and detail-query module.
