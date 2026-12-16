# Kartly E-commerce Architecture

## Scope

This specification covers the Kartly header and footer, category and product browsing, product details, bag review, and existing-user login. The route-aware application shell normally renders the shared header and footer; `/checkout` omits both, while `/login` renders the header without the footer. Header and footer content remains static except that the Bag control displays the live bag item count described below.

## Components

| Component | Responsibility | Interactions |
|---|---|---|
| `AppShell` | Provide the route-aware page frame and mount the shared header, routed page, and footer where applicable. | Wraps all routes; supplies shared Redux state; omits both global header and footer on `/checkout`, and omits the footer on `/login`. |
| `LandingPage` | Render the landing-page content inside the shared shell. | Mounted by `AppShell`; requests category data through `CategoryService`. |
| `KartlyHeader` | Render the brand, category, search, and shopping-tool placeholders; display the bag item count. | Mounted by `AppShell`; reads `BagStateService`'s item-count selector. The Bag placeholder remains non-navigating unless a separate story changes that behavior. |
| `KartlyFooter` | Render the static shopping and useful-link labels, customer policies, app badges, social icons, guarantee and return notices, popular searches, and bottom notices. Adapt the layout to desktop, tablet, and mobile screen sizes. | Mounted by `AppShell`; footer text items, app badges, and social icons have no destinations and do not navigate or call an API. |

## Data Model

Header and footer content is static presentation content, with the exception of the Bag counter, which reads the shared bag state defined in the Add to Bag capability below. The header and footer have no independent persisted model. The Login capability adds a `User` persistence model and a minimal frontend-only customer profile session; it does not create a backend session or token.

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
    Visitor --> AppShell
    AppShell --> KartlyHeader
    AppShell --> LandingPage
    AppShell --> KartlyFooter
    AppShell --> LoginPage
    AppShell --> CheckoutPage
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
    CheckoutPage -->|"Login Now: /login?returnTo=/checkout"| LoginPage
    LoginPage --> AuthApi
    AuthApi --> AuthController
    AuthController --> AuthService
    AuthService --> UserRepository
    UserRepository --> UserTable["Postgres users"]
    AuthService -->|"200 user DTO or generic 401"| AuthController
    LoginPage -->|"Store minimal profile"| BrowserStorage["FE localStorage"]
    LoginPage -->|"returnTo=/checkout"| CheckoutPage
    LoginPage -->|"no returnTo"| LandingPage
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

## Add to Bag, Bag Counter, and Bag Review — Prior Option B Proposal

> **Status:** This section preserves the earlier BE-persisted bag proposal for traceability. The current Login brief states that the bag is FE-only; therefore the Option B persistence and endpoint details below are not active for this build. The source Add to Bag story is outside this architecture-document update and should be aligned before implementation.

### Capability Summary

The Add to Bag capability enables customers to add a product detail-page variant only after selecting the option groups required by that specific product, updates the shared header count, and opens a bag-review page at `/bag`. Guest bag data is persisted in the FE across refreshes. Authenticated customers have a corresponding backend-persisted bag as well as an FE-persisted copy; the BE remains authoritative for authenticated bag reads and writes. The feature adds no order placement, payment, shipping, tax, quantity-edit, removal, or Wishlist behavior.

### Scope

**In scope**

- Validate colour and size selections against the individual product's supplied options and the apparel/non-apparel rule.
- Show per-group red error text and a shake animation when a required selection is missing; clear each group's error when corrected.
- Add one item on each successful Add to Bag action; adding the same selected variant again increments that line quantity by one.
- Persist guest bags in FE local storage and authenticated customer bags in both FE local storage and the BE.
- Expose authenticated bag `POST` and `GET` operations.
- Drive the header Bag counter from the sum of bag-line quantities.
- Show the success toast and change the product-page button label to `GO TO BAG ->`.
- Render a bag-review page with the `BAG`, `ADDRESS`, `PAYMENT` stage bar, bag lines, and merchandise total.
- Apply a deterministic `UPDATE` to existing product rows so at least one apparel product per apparel category is size-only; insert no product rows.
- Reuse the shared application shell, header, button styling, existing product-detail option chips, and product API data.

**Out of scope**

- Guest bag persistence in the BE or any unauthenticated bag endpoint.
- Order submission, payment, address capture, shipping, delivery estimates, coupon application, tax calculation, or platform fees.
- Quantity editing, item removal, or functional Wishlist.
- Changes to the existing category or product-detail read contracts.
- Guest-to-account bag merge policy; that integration behavior belongs to the login story.

### Option and Persistence Decision

**Chosen option: Option B, BE-persisted bags for authenticated customers.** The accepted bag story requires a signed-in customer's bag to persist in both FE and BE, which Option A's no-endpoint/no-table constraint would contradict. Guest bags remain FE-only and survive refresh through local persistence. Authenticated bag snapshots also persist in the FE for refresh continuity, while a successful `GET /api/v1/bag` response replaces the FE snapshot with the backend bag. The login story owns account identity mapping and any guest-to-account merge behavior.

### Assumptions

- The authenticated principal has a customer UUID supplied by the approved login/JWT flow; bag endpoints require the `customer` role.
- A successful Add to Bag action adds exactly one unit. The request does not accept a client-supplied quantity.
- The same product with the same selected colour/size combination increments its existing line quantity by one.
- A product's `colors` and `sizes` arrays are the source of truth; an option value not supplied by that product is invalid.
- Apparel category classification follows the category mapping in the Product Detail Page story. Non-apparel has no size group; `["One Size"]` is a placeholder, not a required size.
- Product currency is `INR` for the current seeded catalogue. Bag totals use each current product price multiplied by its quantity.
- `addedAt` is the line's creation timestamp (`created_at`); incrementing an existing line does not reset that timestamp.
- The API and database use the customer UUID from the login story; the exact identity table/foreign-key target must match that story rather than creating a duplicate identity model.
- The stage labels are fixed as `BAG`, `ADDRESS`, and `PAYMENT`. Only the Bag stage has behavior in this feature.

### Non-Functional Needs

- No numeric latency or availability target for bag operations is specified; do not introduce a new SLA in implementation.
- Guest add/read operations use local state and local storage and make no bag API request.
- `GET /api/v1/bag` returns lines and aggregates in one database round trip; it must not use N+1 product lookups.
- Backend bag reads and writes are scoped to the authenticated customer UUID; one customer's token cannot access another customer's bag.
- The item count is derived from the sum of line quantities, not the number of button clicks.
- FE refresh hydration must not show a previous product's option selection or a success state for an unsuccessful backend write.
- The API returns optional selected option fields omitted when absent, never `null`, and `items` as an array, including for an empty bag.
- Images in bag rows use their existing absolute product URLs; failed images use the existing product-image fallback.
- Exact toast display duration, different-variant line grouping, and the direct empty-bag presentation are not specified and remain open.

### Components

| Component | Responsibility | Interactions |
|---|---|---|
| `ProductDetailPage` | Own detail-page option selections and Add to Bag / Go to Bag button state. | Uses the existing product-detail response; delegates option checks to `BagOptionValidator` and state changes to `BagStateService`. |
| `BagOptionValidator` | Evaluate required groups per product before the add and produce the missing-group set. | Checks supplied `colors[]`, applicable apparel `sizes[]`, and selected values; it performs no network request. |
| `BagStateService` | Provide the single FE item-count selector and coordinate guest/local state with authenticated bag API state. | Hydrates/persists FE state; calls `POST /api/v1/bag/items` and `GET /api/v1/bag` only for authenticated customers. |
| `BagSlice` | Hold the guest bag in client state. | Available through the existing Redux store; authenticated bag data remains in the RTK Query cache rather than being duplicated in a second application slice. |
| `KartlyHeader` | Display the shared bag item count in the Bag icon. | Reads `BagStateService`'s `itemCount`; does not compute its own count or add navigation behavior. |
| `BagToastHost` | Render one global add-confirmation toast. | Mounted once by `AppShell`; receives success events from `BagStateService`. |
| `BagPage` | Render the bag review route, item lines, summary, total, and continue-shopping action. | Reads local guest state or loads authenticated state with `GET /api/v1/bag`; renders `CheckoutStageBar`. |
| `CheckoutStageBar` | Render reusable ordered stages `BAG`, `ADDRESS`, and `PAYMENT`. | `BagPage` marks `BAG` active; future stages are visual only and have no behavior in this feature. |
| `OptionGroup` | Render supplied options, missing-selection text, and the shared shake state. | Receives one option group from `ProductDetailPage`; uses the reusable `option-group--shake` class. |
| `BagController` | Expose authenticated bag add and read operations. | Handles `POST /api/v1/bag/items` and `GET /api/v1/bag`; delegates to `BagService`. |
| `BagService` | Enforce customer ownership, product option rules, line increment behavior, and bag totals. | Uses `BagRepository` and the authenticated customer UUID; maps results to DTOs. |
| `BagRepository` | Persist and query bag lines and related product display fields. | Writes `bag_items`; reads bag lines joined with `products` in one query for GET. |
| `BagItem` | Persist one customer's selected product variant and quantity. | References one authenticated customer and one product. |
| `BagResponseDto` / `BagLineDto` | Define the public bag and line response shapes. | Return product display fields, selected options when present, line quantity, `addedAt`, item count, total price, and currency. |
| `ProductOptionSeedUpdate` | Set deterministic size-only examples in existing apparel products. | Updates only product option data; inserts no products and leaves non-apparel data unchanged. |

### Data Model

#### Bag persistence (Option B)

The feature adds one PostgreSQL table, `bag_items`. A bag is associated with the authenticated customer through `customer_id`; guests are not stored in this table.

| Table | Column | Type | Required | Constraint / relationship |
|---|---|---|---|---|
| `bag_items` | `id` | UUID | Yes | Primary key; line identifier. |
| `bag_items` | `customer_id` | UUID | Yes | Foreign key to the customer identity established by the login story. |
| `bag_items` | `product_id` | UUID | Yes | Foreign key to `products.id`. |
| `bag_items` | `selected_colour` | TEXT | No | Optional; omitted from JSON when no colour is selected. |
| `bag_items` | `selected_size` | TEXT | No | Optional; omitted from JSON when no size is selected. |
| `bag_items` | `quantity` | INTEGER | Yes | Defaults to 1; must be greater than 0. No quantity-edit endpoint is in scope. |
| `bag_items` | `created_at` | TIMESTAMPTZ | Yes | UTC creation time; response `addedAt`. |
| `bag_items` | `updated_at` | TIMESTAMPTZ | Yes | UTC update time; updated when quantity changes. |

Required indexes are an index on `product_id` for the product foreign key and an index beginning with `customer_id` for customer bag reads. The customer/product lookup also needs to locate a line with the same selected option combination so repeated adds can increment quantity. The exact unique-index implementation must respect nullable option columns and the PostgreSQL version; do not assume nullable columns compare equal in a conventional unique index.

`GET /api/v1/bag` joins bag lines to `products` to obtain the current `name`, `image_url`, `price`, and `currency`. These are response fields, not duplicated snapshot columns in `bag_items`. `itemCount` is `SUM(quantity)` and `totalPrice` is `SUM(products.price * quantity)`.

#### Independent product-option seed update

The seed variation is independent of the bag-table migration. Rank existing products deterministically within each apparel category by `id`; for every third apparel product, update only `colors` to the database's empty-array representation. Preserve its sizes and all other fields. Leave non-apparel products unchanged, including their `["One Size"]` placeholder and colour options. With the existing 20 products per category, this yields at least one size-only item per apparel category. The operation is an `UPDATE` only; no product rows are inserted or deleted.

### Sequence Flows

**Add blocked**

1. Customer selects `ADD TO BAG` on a loaded product detail page.
2. `BagOptionValidator` evaluates only the groups supplied by that product and applicable to its category.
3. If one or more required groups are unselected, the page displays red error text above each missing group and applies the shared shake class to each offending group.
4. No bag mutation, API request, success toast, counter change, or button-label change occurs.
5. Selecting a missing option clears that group's error and shake; the customer can retry Add to Bag.

**Add succeeds**

1. Customer selects `ADD TO BAG`; the FE confirms all required options are selected.
2. For a guest, `BagStateService` adds one unit to the FE bag and persists the resulting bag to local storage.
3. For an authenticated customer, `BagStateService` submits `productId` and selected options to `POST /api/v1/bag/items`; the API revalidates product existence and the per-product option rule before writing.
4. When the mutation succeeds, the FE updates the shared bag state, FE persistence, and header counter from the returned line/count state.
5. The button changes to `GO TO BAG ->`, all option errors/shakes clear, and `BagToastHost` shows the success toast.
6. If the authenticated mutation fails, the FE does not display a success-shaped state or increment the header count.

**Go to Bag**

1. Customer selects `GO TO BAG ->`.
2. The router changes to `/bag` without unmounting the shared app shell.
3. The guest page renders from the FE-persisted bag; the authenticated page loads `GET /api/v1/bag` and reconciles the FE snapshot with the BE result.
4. `BagPage` renders lines, merchandise total, and the reusable stage bar with `BAG` active; `ADDRESS` and `PAYMENT` remain visual-only.

**Refresh survival**

1. On refresh, FE state is hydrated from local storage for guests and signed-in customers.
2. Guests continue from the hydrated FE bag without a backend request.
3. Signed-in customers load `GET /api/v1/bag`; the authenticated BE response becomes the current bag state while the FE retains its persisted copy for refresh continuity.
4. Guest-to-account merge behavior is not defined here and remains with the login story.

### Contracts and Invariants

**The FE may rely on**

- A blocked add changes neither bag contents nor counter and shows no success toast.
- A successful add contributes exactly one unit; repeated add of the same selected variant increments its quantity by one.
- The header counter is the sum of all bag line quantities and comes from the shared bag-state selector.
- Guest bag data survives refresh in local storage; authenticated bag data survives refresh in both FE persistence and the BE.
- Checkout stage labels and order are exactly `BAG`, `ADDRESS`, `PAYMENT`; only `BAG` is active in this feature.
- Optional `selectedColour` and `selectedSize` are omitted rather than serialized as `null`; bag `items` is always an array.

**The API may rely on**

- `POST /api/v1/bag/items` and `GET /api/v1/bag` are called only by authenticated customers.
- The customer UUID comes from the validated JWT identity, not from a client-supplied request field.
- Product option groups and offered values come from the persisted product and category data; the API does not trust FE validation.
- `quantity` is increased by one per successful add and is always positive.

### Traceability

| Scenario | Component | Endpoint |
|---|---|---|
| `Add to Bag — Show the default Add to Bag label` | `ProductDetailPage` | None — local UI state. |
| `Add to Bag — Block an add when colour is unselected for a product with both options` | `BagOptionValidator` | None — client validation stops before mutation. |
| `Add to Bag — Block an add when size is unselected for a product with both options` | `BagOptionValidator` | None — client validation stops before mutation. |
| `Add to Bag — Block an add when size is unselected for a size-only apparel product` | `BagOptionValidator` | None — client validation stops before mutation. |
| `Add to Bag — Block an add when colour is unselected for a colour-only non-apparel product` | `BagOptionValidator` | None — client validation stops before mutation. |
| `Add to Bag — Add a product with both required options selected` | `BagStateService` | `POST /api/v1/bag/items` for authenticated customers; guest uses local persistence. |
| `Add to Bag — Add a size-only apparel product with its size selected` | `BagStateService` | `POST /api/v1/bag/items` for authenticated customers; guest uses local persistence. |
| `Add to Bag — Add a colour-only non-apparel product with its colour selected` | `BagStateService` | `POST /api/v1/bag/items` for authenticated customers; guest uses local persistence. |
| `Add to Bag — Add a product with no required options` | `BagStateService` | `POST /api/v1/bag/items` for authenticated customers; guest uses local persistence. |
| `Add to Bag option feedback — Clear a colour error after colour selection` | `OptionGroup` | None — local UI state. |
| `Add to Bag option feedback — Clear a size error after size selection` | `OptionGroup` | None — local UI state. |
| `Add to Bag option feedback — Keep one value selected per option group` | `OptionGroup` | None — local UI state. |
| `Bag feedback — Confirm a newly added product` | `BagStateService` | `POST /api/v1/bag/items` for authenticated customers; guest uses local persistence. |
| `Bag feedback — Increase quantity when the same selected variant is added again` | `BagService` | `POST /api/v1/bag/items`. |
| `Go to Bag — Navigate from a successfully added product` | `BagPage` | `GET /api/v1/bag` for authenticated customers; guest uses local persistence. |
| `Bag review — View the three-stage checkout header` | `CheckoutStageBar` | None — local presentation. |
| `Bag review — View the products and bag total` | `BagPage` | `GET /api/v1/bag` for authenticated customers; guest uses local persistence. |
| `Continue shopping — Return from checkout to shopping` | `BagPage` | None — client-side route behavior. |
| `Continue shopping — Restore a guest bag after a page refresh` | `BagStateService` | None — local storage. |
| `Continue shopping — Keep a signed-in user's bag in frontend and backend persistence` | `BagStateService` | `GET /api/v1/bag`. |
| `Product detail recovery — Retry a failed detail request` | `ProductDetailService` | `GET /api/v1/products/{productId}`. |
| `Product detail recovery — Keep the image fallback when the image fails` | `ProductImage` | `GET /api/v1/products/{productId}`. |
| `Seeded product option variation — Provide size-only apparel examples in every apparel category` | `ProductOptionSeedUpdate` | None — deterministic database `UPDATE`. |
| `Seeded product option variation — Preserve non-apparel colour-only options` | `ProductOptionSeedUpdate` | None — deterministic database `UPDATE`. |
| `Bag persistence — Persist a guest bag in the frontend` | `BagStateService` | None — local storage. |
| `Bag persistence — Persist a signed-in user's bag in both places` | `BagService` | `POST /api/v1/bag/items`. |
| `Bag persistence — Keep a signed-in user's bag private to that account` | `BagService` | `GET /api/v1/bag`. |

### Main Flow

```mermaid
flowchart LR
    ProductDetailPage --> BagOptionValidator
    BagOptionValidator -->|missing option| OptionGroupError["Red error + shared shake class"]
    BagOptionValidator -->|valid| BagStateService
    BagStateService -->|guest| LocalStorage["FE local storage"]
    BagStateService -->|signed-in POST| BagController
    BagController --> BagService
    BagService --> BagRepository
    BagRepository --> Postgres["Postgres bag_items + products"]
    BagStateService --> KartlyHeader["Shared header count"]
    BagStateService --> BagToastHost
    ProductDetailPage -->|GO TO BAG -> /bag| BagPage
    BagPage -->|signed-in GET| BagController
    BagPage -->|guest read| LocalStorage
    BagPage --> CheckoutStageBar["BAG / ADDRESS / PAYMENT"]
```

### FE Architecture Notes

| Concern | Architecture decision |
|---|---|
| Shared state/provider | Follow the repository's Redux Toolkit convention for shared cart/auth state; do not introduce a React Context for global bag state. The existing Redux `Provider` wraps `AppShell` and all routes. |
| Guest persistence | Persist the guest `BagSlice` to browser local storage and hydrate it before rendering the counter or bag page. No guest bag request is sent to the BE. |
| Signed-in persistence | Persist the RTK Query bag cache for FE refresh continuity and use RTK Query for authenticated GET/POST. A successful `GET /api/v1/bag` response replaces the cached snapshot; do not duplicate it in `BagSlice`. |
| Single counter source | `BagStateService.selectBagItemCount` is the single selector consumed by `KartlyHeader`; it sums quantities from the active guest or authenticated bag state. Components do not increment their own counters. |
| Toast | Mount one `BagToastHost` once inside `AppShell`, below the persistent header. Position it at the upper-right beneath the header, with the dark background and bold white text shown in the reference. Exact auto-dismiss duration remains undecided. |
| Shake | Define one reusable `.option-group--shake` class in the shared SCSS and apply it to each group missing a required selection. Error text is rendered immediately above that group's chips. |
| Bag route | Use public route `/bag` for the current bag review stage. `GO TO BAG ->` navigates there. |
| Stage bar | Create reusable `CheckoutStageBar`; it renders `BAG`, `ADDRESS`, `PAYMENT` in order. Only `BAG` has active behavior in this feature. |
| Header/footer shell | Reuse `AppShell`, `KartlyHeader`, and `KartlyFooter` on `/bag` and existing routes; header reads the shared count. |
| Existing product detail page | Reuse existing product-detail page, option chips, product query, and button styling. The earlier disabled Add to Bag requirement is superseded by this capability; Wishlist remains non-functional. |

### Reuse Note

New elements are bag state/persistence, per-product option validation, bag APIs for authenticated customers, `BagPage`, `BagToastHost`, `CheckoutStageBar`, and the option-group shake state. Reuse the existing product detail page and options, shared `AppShell` and header/footer, existing button styling, Redux Provider/store, RTK Query transport, product DTO data, and product image fallback.

### Open Questions

- What is the approved toast auto-dismiss duration?
- Should two lines for the same product with different selected options be separate bag lines? The current story only confirms quantity increment for an identical selected variant.
- What should `/bag` display when opened directly with an empty bag?
- Does the story's "Filter action" refer to selecting colour/size chips, or is a separate detail-page filter intended?

## Login Page

### Capability Summary

The Login capability lets an existing Kartly customer submit an email and password for verification against the `users` table. On success, the API returns only the user's Guid, name, and email; the frontend persists that minimal profile in local storage and routes the customer back to `/checkout` when arriving through checkout's Login Now action, or to the landing page after direct navigation. This build does not issue tokens or create a backend session.

### Scope

**In scope**

- `GET /login` renders the shared site header, no footer, a gradient `Kartly stylishlisy` wordmark, email and password fields, and a themed Login button.
- Client-side required-field and email-shape validation; invalid values are not submitted.
- Loading state and disabled submit button while the login request is in flight.
- Existing-user credential verification through the API and a generic invalid-credentials response.
- Minimal `{ userId, name, email }` frontend session in local storage and the specified post-login redirect.
- A development-only existing-user seed path sufficient to exercise login; no production credential values are committed.

**Out of scope**

- Registration, password reset, social login, email verification, logout, token issuance/refresh, backend sessions, and authenticated API authorization.
- Payment, checkout order processing, account management, or changing the checkout page's bag contents.
- New user-facing API operations beyond login.

### Assumptions

- Login is for existing users only. No user is automatically registered by this endpoint.
- A single manual development-only user row is provisioned outside production to test successful login.
- The checkout action passes the internal return marker `returnTo=/checkout`; direct visits omit it. Only this known in-app destination is used.
- The frontend route for the landing page is `/`.
- The token `stylishlisy` is preserved exactly in the wordmark template and is filled at runtime; its value before authentication is unresolved.
- Login API requests use the existing relative `/api` Vite proxy and HTTPS API transport.
- Email and password are required strings; the email must have a valid email shape. No further length or normalization rule is specified by the stories.

### Non-Functional Needs

- The API returns the same HTTP status and generic error body for an unknown email and a wrong password, preventing user enumeration through response content.
- Passwords and submitted credentials are never logged or returned; the response contains no password, hash, or token.
- The endpoint is public because it is the credential-verification operation. No other API endpoint is made authenticated by this feature.
- The FE stores only `{ userId, name, email }` in local storage. This client-side profile is not proof of identity and must not be trusted by future protected API operations.
- No numeric latency or availability target is specified; retain existing API operational expectations.

### Session Decision

**Chosen option: Option A, frontend-only session.** After a successful login, the FE stores `{ userId, name, email }` in local storage and hydrates the Redux auth state from that value on page load. This is consistent with the login brief's no-token/no-refresh requirement and the current FE-only bag context, while avoiding a token or backend session contract that is not part of this build. The stored profile is only a UI session marker; any future server-authorized operation requires a real server-verifiable session or token before it can rely on the logged-in identity.

### Components

| Component | Responsibility | Interactions |
|---|---|---|
| `AppShell` | Render the shared site header on `/login` and omit the footer for that route. | Hosts `LoginPage`; uses the existing route-aware shell and shared theme. |
| `LoginPage` | Render and validate the form, loading state, inline errors, and successful redirect. | Reads `returnTo`; calls `useLoginMutation`; dispatches the returned profile to `AuthSlice` and local storage. |
| `authApi` / `useLoginMutation` | Send login credentials and map the endpoint response and errors to the FE. | Sends relative `POST /api/v1/auth/login` through the Vite `/api` proxy. |
| `AuthSlice` | Hold the minimal frontend-only user profile. | Hydrates from and persists to local storage; contains no access token. |
| `LoginRequestValidator` | Reject missing credentials and malformed email before credential verification. | Validates `LoginRequestDto`; produces HTTP 400 for malformed API input. |
| `AuthController` | Expose the public login endpoint and map service outcomes to HTTP responses. | Accepts `LoginRequestDto`; delegates to `AuthService`; returns only the public user response. |
| `AuthService` | Verify an existing user's credentials and apply the generic invalid-credentials result. | Uses `UserRepository`; does not create users or sessions. |
| `UserRepository` | Retrieve the matching user record for credential verification. | Reads the `users` table in Postgres by email. |
| `LoginResponseDto` | Define the safe successful API response. | Contains `userId`, `name`, and `email` only. |

### Data Model

This capability adds the `users` table; there are no user relationships required by the login operation.

| Table | Column | Type | Required | Constraint / relationship |
|---|---|---|---|---|
| `users` | `id` | UUID | Yes | Primary key; serialized as `userId` Guid string. |
| `users` | `name` | TEXT | Yes | Public display name returned by login. |
| `users` | `email` | TEXT | Yes | Unique; used to locate the existing user. |
| `users` | `password` | TEXT | Yes | Development only: a manual local seed row may store a plain password. It must not be placed in source-controlled seed data or used in production. |
| `users` | `created_at` | TIMESTAMPTZ | Yes | UTC creation timestamp. |
| `users` | `updated_at` | TIMESTAMPTZ | Yes | UTC last-update timestamp. |

**Password storage decision:** For the development build, use a single manually provisioned local-only row with a plain password, as permitted by the feature brief; do not document or commit a literal credential. Production must replace this with a one-way password hash (for example, a `password_hash` column) and verify submitted passwords against that hash. The API response never includes either representation.

### Sequence Flows

**Checkout sign-in and return**

1. The customer selects `Login Now` on checkout.
2. The FE navigates to `/login?returnTo=%2Fcheckout`.
3. `AppShell` renders the shared header and no footer; `LoginPage` renders the form.
4. The customer enters email and password. Empty fields or an invalid email shape show inline validation and do not call the API.
5. On submit, the page shows loading feedback and disables the Login button.
6. `authApi` sends `{ "email": "…", "password": "…" }` to the Vite proxy at `/api/v1/auth/login`.
7. `AuthController` validates the request, `AuthService` asks `UserRepository` to verify the existing user in Postgres, and the API returns the public user DTO.
8. The FE saves exactly `{ userId, name, email }` in local storage, updates `AuthSlice`, and navigates to `/checkout`.

**Direct sign-in**

1. A customer navigates directly to `/login` without `returnTo`.
2. The same form validation and API verification run.
3. On success, the FE persists the profile and navigates to `/`.

**Invalid credentials**

1. The request is structurally valid but the email is unknown or the password does not match.
2. The API returns the same generic 401 status and body in both cases.
3. The FE displays an inline invalid-credentials error, stays on `/login`, and does not update the local session.

**Malformed input**

1. The FE blocks empty fields and malformed email shape without sending a request.
2. If a malformed request reaches the API, `LoginRequestValidator` returns 400 before `AuthService` or the database is called.

### Contracts and Invariants

**The FE may rely on**

- A successful login returns exactly the public user identity fields `userId`, `name`, and `email`.
- A successful response contains no password, password hash, or token.
- Unknown email and wrong password have the same generic 401 response.
- Client-side empty/malformed input does not submit; submitting valid-shaped input shows loading and disables the button until completion.
- Checkout-origin login returns to `/checkout`; direct login returns to `/`.
- Refresh rehydrates the minimal profile from local storage, but no backend refresh or authorization is implied.

**The API may rely on**

- The login request is anonymous and contains `email` and `password`.
- Credential verification applies only to existing rows; this endpoint never registers or mutates a user.
- Malformed email or missing credentials fail with 400 before user verification.
- A successful response contains public profile fields only; invalid credentials never return user data.

### Traceability

| Scenario | Component | Endpoint |
|---|---|---|
| `Login Page — Open login from checkout` | `LoginPage` | None — client-side route transition |
| `Login Page — Render the login page` | `LoginPage` | None — client-side rendering |
| `Login Page — Require both login fields` | `LoginPage` | None — client-side validation |
| `Login Page — Reject an email value with an invalid shape` | `LoginPage` | None — client-side validation |
| `Login Page — Show a loading state while signing in` | `LoginPage` | `POST /api/v1/auth/login` |
| `Login Page — Return to checkout after successful sign-in from checkout` | `LoginPage` | `POST /api/v1/auth/login` |
| `Login Page — Go to the landing page after direct successful sign-in` | `LoginPage` | `POST /api/v1/auth/login` |
| `Login Page — Show an inline error for rejected credentials` | `LoginPage` | `POST /api/v1/auth/login` |
| `Login API — Return the existing user for correct credentials` | `AuthService` | `POST /api/v1/auth/login` |
| `Login API — Reject an email that is not associated with a user` | `AuthService` | `POST /api/v1/auth/login` |
| `Login API — Reject an incorrect password` | `AuthService` | `POST /api/v1/auth/login` |
| `Login API — Reject malformed email input` | `LoginRequestValidator` | `POST /api/v1/auth/login` |
| `Login API — Reject missing credential fields` | `LoginRequestValidator` | `POST /api/v1/auth/login` |

### FE Architecture Notes

| Concern | Architecture decision |
|---|---|
| Route and shell | Add `/login`; reuse the shared `AppShell` header and theme, and suppress the footer only on this route. Checkout remains a separate shell exception. |
| Login page | Place the page at `frontend/src/pages/LoginPage.tsx`; use email then password fields, a loading/disabled submit state, and inline validation/API errors. |
| Auth query | Place the RTK Query mutation in `frontend/src/api/authApi.ts`; use the relative `/api/v1/auth/login` URL through the existing Vite proxy. |
| Session state | Keep `{ userId, name, email }` in the existing Redux auth slice and persist/hydrate the same minimal object in local storage. Do not store credentials, password data, or a token. |
| Return marker | Checkout's `Login Now` action routes to `/login?returnTo=%2Fcheckout`; after success, use `/checkout` only for this known marker and `/` otherwise. |
| Wordmark | Reuse the theme gradient and preserve the template token spelling `stylishlisy`; fill it at runtime as specified by the FE story. |
| Login action | Wire checkout's `Login Now` action to `/login?returnTo=%2Fcheckout`; it must be interactive for this flow. |

### Reuse Note

The new elements are the login page, login API mutation, `LoginRequestDto`, `LoginResponseDto`, request validator, auth service/repository path, users table, and frontend-only profile persistence. Reuse the existing `AppShell`, site header, route handling, Redux Toolkit store, Vite proxy, and theme gradient/button styling. No token, backend session, bag endpoint, or checkout business logic is added by the login capability.

### Compatibility Note

The current Login brief's FE-only bag is the active persistence decision for this build. The earlier Option B bag section above and its API contract below are retained as historical design material, not active endpoints. The separate Add to Bag story still describes BE persistence and should be aligned before implementation.

### Open Questions

- What runtime value should replace the exact wordmark token `stylishlisy` for a customer who has not signed in yet?
- What exact validation-error copy should the form display?
- After rejected credentials, should the email and password fields be cleared or retain their values?
