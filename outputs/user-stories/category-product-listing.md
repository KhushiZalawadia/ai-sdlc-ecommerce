# Category Product Listing

## FE

1. **Open the category product page**
   - As a customer, I want to click a category and open a dedicated product-listing page, so that I can browse products from that category.
   - **Acceptance Criteria**
     - Given a category card is displayed, when the customer selects the category or its "SHOP NOW" action, then the browser navigates to a dedicated product-listing page for that category.
     - The route uses the readable category name and does not require a category id in the URL.
     - The FE resolves the selected category name to the category id before requesting products.
     - The category name in the route and category heading identify the category to the customer.
     - A direct page URL containing a category name opens the product-listing experience for that category.
     - The FE resolves the category name against the category list and checks the category id for the matching record.
     - If a category name is duplicated, the FE does not assume the match; it uses the selected category's id to distinguish the destination.
     - If duplicate names cannot be distinguished from the route, the FE shows a not-found state rather than requesting products for an arbitrary category.
     - If the category name does not identify an existing category, the page shows a not-found state and does not call the product endpoint.
     - Malformed or unknown route values are not sent to the product endpoint.
     - Category names in routes use URL-safe encoded values and are matched case-insensitively after decoding.

2. **Render product cards**
   - As a customer, I want each product to be displayed consistently on the listing page, so that I can identify products and compare them quickly.
   - **Acceptance Criteria**
     - Given products have loaded for a category, when a product card is rendered, then the card shows the product image at the top.
     - The first line below the image shows the brand name.
     - The second line below the image shows the product name.
     - The bottom line shows the product price.
     - The price is displayed in Rs with up to two decimal places.
     - For an out-of-stock product, the card is visually greyed out and displays "OUT OF STOCK" in red instead of the price.
     - An out-of-stock card is disabled and cannot be selected for normal product purchase navigation.
     - The product card uses the product id from the API as a Guid string and identifies the card uniquely.
     - The card layout remains readable and contained across supported viewport sizes.

3. **Show a loading state**
   - As a customer, I want visible feedback while products are loading, so that I know the listing page is working.
   - **Acceptance Criteria**
     - Given a category product request is in progress, when the listing page is displayed, then it shows product-card placeholders or a loading indicator.
     - Loading placeholders use grey product-card skeleton shapes with an animated grey pulse or shimmer.
     - The loading state does not display stale products from a previously opened category.
     - The loading state is replaced by product cards, the empty state, or the error state when the request completes.

4. **Show an empty state**
   - As a customer, I want clear feedback when a category has no products, so that I know the category exists but is not currently stocked.
   - **Acceptance Criteria**
     - Given the API returns a successful response with an empty product list, when the response is rendered, then the page shows a category-specific empty state.
     - The empty state displays the text "No products found".
     - The empty state is distinct from an API error state.
     - The empty state does not render product cards or pagination controls.

5. **Show an error state**
   - As a customer, I want a clear message when products cannot be loaded, so that I know whether to retry or leave the page.
   - **Acceptance Criteria**
     - Given the product request fails or times out, when the listing page receives the failure, then it shows a non-stale error state.
     - The error state includes a retry action.
     - Selecting retry requests the same category, page, page size, and sort selection.
     - Given the API returns 404 for an unknown category, the page shows a not-found state rather than an empty state.
     - Given the API returns 400 for invalid request input, the page shows an invalid-request state without exposing raw technical details.

6. **Paginate products**
   - As a customer, I want to move through pages of products, so that I can browse categories with more products than fit on one page.
   - **Acceptance Criteria**
     - Given a category has multiple pages, when the first page loads, then the UI uses the backend's `page`, `pageSize`, `totalCount`, and `totalPages` metadata.
     - The UI does not add fabricated page data or derive a requested page from unverified totals.
     - Given a next or previous page action is available, when it is selected, then the page request uses the corresponding page number.
     - Previous is unavailable on page 0 and next is unavailable on the final page.
     - Changing page loads that page and replaces the previous page's stale cards.
     - Given the API returns `totalCount: 0`, the UI shows the empty state and does not show pagination controls.

7. **Provide a broken-image fallback**
   - As a customer, I want a usable placeholder when a product image cannot load, so that the card remains understandable.
   - **Acceptance Criteria**
     - Given a product's image URL fails to load or is unusable, when the card is rendered, then it shows a product-image fallback.
     - A grey no-image or skeleton image placeholder is acceptable for the fallback.
     - The fallback does not break the card layout or hide the brand, name, and price.
     - The fallback is applied per card and does not alter the original image URL or other products.
     - Given a valid absolute image URL loads successfully, the card displays that image.

8. **Navigate back to the category grid**
   - As a customer, I want to return to the category grid, so that I can choose a different category.
   - **Acceptance Criteria**
     - Given the product-listing page is open, when the customer selects the back or landing-page action, then the browser opens the Kartly category grid.
     - Browser back navigation returns to the prior page when that prior page is the landing page and category grid.
     - Returning to the category grid preserves no stale product-listing state as category-grid state.

## BE

9. **Get products by category id**
   - As the Kartly frontend, I want an endpoint that returns products for a category id, so that category pages can display the selected category's products.
   - **Acceptance Criteria**
     - A public GET endpoint is available at `/api/v1/categories/{categoryId}/products`; it reuses the existing category endpoint's public, non-authenticated access convention unless an existing auth convention requires otherwise.
     - `{categoryId}` must identify the category by Guid string.
     - A successful 200 response contains product items and `page`, `pageSize`, `totalCount`, and `totalPages`.
     - Each product contains `id`, `image`, `brand`, `name`, `price`, and `inStock`; `id` is a Guid string and `image` is an absolute URL.
     - `price` is a numeric value; `inStock` is a boolean.
     - `price` is omitted for an out-of-stock product.
     - Out-of-stock products are included in category results.
     - Optional fields follow the project's short style and are omitted when not applicable; they are not sent as `null`.

10. **Paginate category products**
   - As the Kartly frontend, I want deterministic pagination metadata and product slices, so that I can move between listing pages reliably.
   - **Acceptance Criteria**
     - The endpoint accepts optional `page` and `pageSize` query parameters.
     - When omitted, `page` and `pageSize` use a backend-defined default and the response reports the values actually applied.
     - `pageSize` is a positive integer within a backend-defined maximum.
     - The default `page` is 0 and the default `pageSize` is 10.
     - The maximum accepted `pageSize` is 200.
     - `totalCount` equals the number of matching products before pagination.
     - `totalPages` equals the number of pages required for `totalCount` at the applied `pageSize`.
     - Every item is returned at most once when moving sequentially through valid pages.
     - The result set is stable for a given sort, category, page, and page size.
     - Given `page` is less than 0 or greater than or equal to `totalPages` for a non-empty category, the endpoint returns 400.
     - Given a category exists with no products, a request for page 0 returns 200 with an empty `items` array, `totalCount: 0`, and `totalPages: 0`.

11. **Sort category products**
   - As the Kartly frontend, I want a sort option for category products, so that users can change the order of the listing.
   - **Acceptance Criteria**
     - The endpoint accepts an optional `sort` query parameter.
     - When `sort` is omitted, the endpoint applies descending sort (`sort=desc`) as the default.
     - The endpoint supports descending sort using `sort=desc`.
     - The endpoint does not advertise or accept ascending sort in this iteration.
     - A supported `sort` value applies the same ordering across all pages.
     - An unsupported `sort` value returns 400.
     - Sorting does not change `totalCount` or `totalPages`.
     - The response exposes no additional sort data beyond the requested or applied behavior.

12. **Return 404 for a nonexistent category**
   - As a client, I want a nonexistent category id to produce a clear not-found response, so that the caller does not treat it as an empty category.
   - **Acceptance Criteria**
     - Given the category id is syntactically valid but does not identify an existing category, the endpoint returns 404.
     - The 404 error uses the project's standard JSON error shape.
     - The response does not contain product items or pagination metadata.
     - Given a category is deleted after a request begins, the endpoint's result is either a valid 404 or a normal response consistently based on the versioned request.

13. **Return an empty successful result for an existing empty category**
   - As the Kartly frontend, I want existing categories with no products to return a successful empty result, so that the UI can show an intentional empty state.
   - **Acceptance Criteria**
     - Given the category exists and has no products, GET by category id returns 200.
     - The `items` field is an array and is empty.
     - `totalCount` is 0 and `totalPages` is 0.
     - The response reports the applied `page` and `pageSize`.
     - The empty-category response has the same pagination fields and error-free structure as a successful paginated response.

14. **Validate category id and pagination inputs**
   - As an API consumer, I want invalid request inputs to be rejected clearly, so that I do not receive ambiguous or inconsistent results.
   - **Acceptance Criteria**
     - Given `categoryId` is missing or is not a valid Guid string, the endpoint returns 400.
     - Given `page` is missing, the endpoint applies the default page 0.
     - Given `page` is present but is not a non-negative integer, the endpoint returns 400.
     - Given `pageSize` is present but is not a positive integer or exceeds 200, the endpoint returns 400.
     - Given `sort` is malformed or unsupported, the endpoint returns 400.
     - Validation errors use the project's standard JSON error shape and do not expose database or stack-trace details.

## Open Questions
- None.
