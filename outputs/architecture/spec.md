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
```
