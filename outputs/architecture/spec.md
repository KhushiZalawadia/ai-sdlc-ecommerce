# Kartly Header Placeholders

## Scope

This iteration defines the static Kartly header as a standalone UI unit that a landing page can mount. It covers the header placeholders only; it does not add visible or working navigation, search behavior, account behavior, or API integration.

## Components

| Component | Responsibility | Interactions |
|---|---|---|
| `KartlyHeader` | Render the static brand, category, search, and shopping-tool placeholders from the supplied design. | Mounted by the landing page; makes no API requests and provides no navigation behavior. |
| `LandingPage` | Provide the page context and mount the standalone header. | Renders `KartlyHeader`. |

## Data Model

There is no persisted data model for this iteration. The header displays static design content; it does not read or write entities, require database tables, or maintain server-side state.

## Traceability

| Scenario | Component | Endpoint |
|---|---|---|
| `Kartly header placeholders — View the header placeholder layout` | `KartlyHeader` | None — static UI scope; no API endpoint this round. |

## Main Flow

```mermaid
flowchart LR
    LandingPage --> KartlyHeader
    KartlyHeader --> Brand["K logo placeholder"]
    KartlyHeader --> Categories["MEN · WOMEN · KIDS · HOME · BEAUTY · GENZ · STUDIO + NEW"]
    KartlyHeader --> Search["Search placeholder"]
    KartlyHeader --> Tools["Profile · Wishlist · Bag placeholders"]
```
