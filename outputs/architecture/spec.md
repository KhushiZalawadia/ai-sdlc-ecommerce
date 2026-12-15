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
