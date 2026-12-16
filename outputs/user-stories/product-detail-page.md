# Product Detail Page

## FE

1. **Open the product detail page**

   As a customer, I want to open a dedicated detail page from a product card, so that I can review the selected product.

   ```gherkin
   Feature: Product Detail Page
     Scenario: Open a product detail page from a listing card
       Given I am viewing a category product listing
       And a product card has a Guid product id
       When I select the product card
       Then I navigate to the product detail page for that product id
       And the page requests details for that product id

     Scenario: Open a product detail page from a direct link
       Given I have a direct URL containing a Guid product id
       When I open the URL
       Then I see the same product detail page as when navigating from a product card
   ```

   **Acceptance Criteria**
   - Product cards navigate to a dedicated product page whose route identifies the product by its Guid id.
   - The detail request uses the product id from the selected card, not the product name.
   - A direct URL with a valid product Guid loads the corresponding product detail.
   - The page does not display details from a previously selected product while the new product is loading.

2. **View product information**

   As a customer, I want to see the approved product details in a clear order, so that I can assess the product before deciding what to do next.

   ```gherkin
   Feature: Product Detail Page
     Scenario: Render the available product details
       Given product details have loaded
       When the detail page is displayed
       Then I see a breadcrumb reading "<Category Name> / <Product Name>"
       And I see the product image
       And I see the brand and product name
       And I see the price, compare price, and discount badge when available
       And I see the "Inclusive of all taxes" line
       And I see the rating and numeric review count without review text
       And I see the stock status
       And I see the available colour and size chips
       And I see the product description
       And I see a disabled "ADD TO BAG" control and a non-functional Wishlist control
   ```

   **Acceptance Criteria**
   - The detail page shows only these sections, in order: breadcrumb, image, brand, product name, price, compare price, discount badge, "Inclusive of all taxes", numeric rating and review count, stock status, colour chips, size chips, description, disabled Add to Bag, and non-functional Wishlist.
   - The breadcrumb text is exactly `<Category Name> / <Product Name>` and uses the category name and product name returned by the API.
   - The single product image is displayed using its supplied absolute URL as-is.
   - Brand is omitted when absent; it is not shown as `null` or an empty placeholder.
   - The product name is displayed as the prominent heading.
   - Price is displayed as supplied. `compareAtPrice` is struck through when present.
   - A discount badge is displayed only when `discountText` or `discountPercent` is supplied; the FE does not calculate or infer a discount.
   - The "Inclusive of all taxes" line is displayed below the price information.
   - Rating and review count are displayed as numbers when supplied. No review rows or review text are displayed.
   - `inStock: true` displays "In stock"; `inStock: false` displays "Out of stock".
   - Colour and size chips follow the product's supplied options and the category's supported option groups; absent option groups are not shown.
   - The supplied description is displayed as the only product-detail text field.
   - Add to Bag is visible and disabled; Wishlist is visible and non-functional.
   - Optional response properties are handled as absent, not assumed to be `null`.

3. **View product options**

   As a customer, I want to see the supplied colour and size options, so that I can review the available product variants.

   ```gherkin
   Feature: Product Detail Page
     Scenario: Render supplied colour and size options
       Given a product has colour or size options
       When its detail page is displayed
       Then each supplied colour and size is shown as an option chip

     Scenario: Omit unavailable option groups
       Given a product has no colour or size options
       When its detail page is displayed
       Then it does not show empty colour or size option groups
   ```

   **Acceptance Criteria**
   - Each value in a non-empty `colors` or `sizes` array is displayed as an individual option chip.
   - An empty options array does not produce an empty section.
   - Apparel categories (`Kids Wear`, `Men's Footwear`, `Women's Footwear`, `Office Wear`, `Men's Ethnic Wear`, `Men's Activewear`, `Women's Activewear`, `Ethnic Wear`, `Casual Wear`, `Western Wear`, `Sportswear`, `Loungewear`, `Size-Inclusive Styles`, and `Inclusive Styles`) support colour and size groups; show each group only when the product has corresponding values.
   - The catalog category labeled `Ethnic Wear` represents women's ethnic wear for this mapping.
   - For apparel products, supported sizes are `S`, `M`, `L`, and `XL`; display only sizes supplied for the product.
   - Non-apparel categories (`Home Decor`, `Handbags`, `Headphones & Speakers`, `Jewellery`, `Watches`, `Grooming`, `Beauty & Makeup`, and `Bags, Belts & Wallets`) support colour chips when supplied.
   - Non-apparel categories do not display a size option.
   - The FE does not invent colour or size values.
   - Selecting a size or colour marks that option as selected; only one option in each group can be selected at a time.

4. **Show loading and request-error states**

   As a customer, I want feedback while product details load or fail, so that I know whether the page is still working and can retry a failed request.

   ```gherkin
   Feature: Product Detail Page
     Scenario: Show a loading state
       Given a product detail request is in progress
       When the detail page is displayed
       Then I see a loading indicator or detail skeleton

     Scenario: Retry a failed detail request
       Given the product detail request fails
       When I select retry
       Then the FE requests the same product id again
   ```

   **Acceptance Criteria**
   - While the request is in progress, the detail page displays a loading indicator or skeleton rather than incomplete product details.
   - A network or server failure displays an error state with a retry action.
   - Retry requests the same product id.
   - The error state does not present a failed request as an empty product or show stale details.

5. **Handle malformed and unknown product links**

   As a customer, I want invalid or unavailable product links to show a not-found state, so that I do not see a broken detail page.

   ```gherkin
   Feature: Product Detail Page
     Scenario: Handle a malformed product id in the URL
       Given the product detail URL contains a value that is not a Guid
       When the page loads
       Then I see a not-found state
       And the FE does not request the product endpoint

     Scenario: Handle a product that does not exist
       Given the product detail URL contains a valid Guid for no existing product
       When the API responds that the product was not found
       Then I see a not-found state
   ```

   **Acceptance Criteria**
   - A malformed product id is rejected by the FE before the product detail request is sent.
   - A malformed id and a valid but unknown id both display a not-found state, not the empty state or a page crash.
   - The not-found state provides a way back to the category product listing when the category is known.
   - Raw API error details are not shown to the customer.

6. **Show an image fallback**

   As a customer, I want a placeholder when the product image cannot load, so that the detail page remains usable.

   ```gherkin
   Feature: Product Detail Page
     Scenario: Use a fallback for a broken product image
       Given the product detail image URL fails to load
       When the image error is detected
       Then the page displays the product image fallback
       And the remaining product details stay visible
   ```

   **Acceptance Criteria**
   - A failed image load replaces the image with the established no-image or skeleton fallback.
   - The fallback preserves the image area layout and does not hide product text or controls.
   - A valid supplied image URL is used as-is.

7. **Return to the category product listing**

   As a customer, I want to return from product details to the category listing, so that I can continue browsing products.

   ```gherkin
   Feature: Product Detail Page
     Scenario: Return to the listing using the back action
       Given I opened product details from a category listing
       When I select the back action
       Then I return to that category product listing

     Scenario: Use browser back navigation
       Given I navigated from a category listing to product details
       When I use browser back navigation
       Then I return to the category listing
   ```

   **Acceptance Criteria**
   - The detail page provides a back action to the category listing for the product's `categoryId`.
   - Browser back navigation returns to the preceding category listing when that is the navigation history.
   - Returning to the listing does not display another product's stale detail state.

8. **View the approved product detail layout**

   As a customer, I want to see the approved product detail sections, so that I can review the item before making a purchase decision.

   ```gherkin
   Feature: Product Detail Page
     Scenario: Render the detail-page sections shown in the design
       Given product detail data has loaded
       When I view the product detail page
       Then I see the breadcrumb "<Category Name> / <Product Name>"
       And I see one product image, brand, product name, price, compare price, and discount badge when available
       And I see the "Inclusive of all taxes" line, numeric rating and review count, and stock status
       And I see the available colour and size chips and the product description
       And I see a disabled "ADD TO BAG" control and a non-functional Wishlist control
   ```

   **Acceptance Criteria**
   - The page contains only the approved sections and displays them in the order specified in story 2.
   - The breadcrumb displays the API-provided category name and product name as `Category Name / Product Name`.
   - Rating and review count are numeric values only; no review rows or review text are shown.
   - The description is the only product-detail text field.
   - Add to Bag is disabled and Wishlist has no functional action.

## BE

9. **Get one product by id**

   As the Kartly frontend, I want an endpoint that returns one product by its id, so that the detail page can load the selected product's information.

   ```gherkin
   Feature: Product Detail API
     Scenario: Retrieve an existing product
       Given a product exists with the requested Guid id
       When the client requests GET /api/v1/products/{productId}
       Then the API returns 200 with that product's detail fields
       And the response contains a DTO rather than a database entity
   ```

   **Acceptance Criteria**
   - `GET /api/v1/products/{productId}` returns one product identified by a Guid string.
   - The response is one flat JSON object containing `id`, `categoryId`, `categoryName`, `name`, `description`, `image`, `price`, `compareAtPrice`, `currency`, `discountText`, `discountPercent`, `inStock`, `rating`, `reviewCount`, `brand`, `colors`, and `sizes`; it contains no gallery, nested objects, or other related-data collections.
   - `id` and `categoryId` are Guid strings.
   - `categoryName` is the name of the category identified by `categoryId`; it is included in this response so the FE can render the breadcrumb without another call.
   - `description` is a required string.
   - Optional scalar fields are omitted when absent; they are not serialized as `null`.
   - `colors` and `sizes` are arrays and are never `null`; products without options return empty arrays.
   - The response contains no persistence entity or database-only fields.
   - The product image is returned as stored; in development, it may reuse the parent category image URL.

10. **Add product descriptions without seeding new products**

    As the Kartly product catalog, I want seeded products to have a description column populated with placeholder text, so that the detail page can display a description without creating duplicate products.

    ```gherkin
    Feature: Product Detail API
      Scenario: Add and populate descriptions for the seeded products
        Given the database contains the 440 seeded product rows
        When the product-description database update is applied
        Then the products table has a non-null description text column with an empty-string default
        And one update populates descriptions with Lorem Ipsum for the existing 440 rows
        And no product rows are inserted
    ```

    **Acceptance Criteria**
    - The sole schema change is `ALTER TABLE products ADD COLUMN description text NOT NULL DEFAULT '';`.
    - One `UPDATE` fills `description` with Lorem Ipsum placeholder text for each of the 440 existing seeded products.
    - No new product rows are seeded or inserted.
    - The product detail endpoint remains a single call returning one flat object; it does not return a gallery, nested data, or related-data collections.

11. **Validate product id**

    As an API consumer, I want malformed product ids rejected consistently, so that invalid requests do not cause database errors.

    ```gherkin
    Feature: Product Detail API
      Scenario: Reject a malformed product id
        Given the product id path value is not a Guid
        When the client requests the product detail endpoint
        Then the API returns 400 with the standard JSON error shape
    ```

    **Acceptance Criteria**
    - A missing or malformed `productId` returns 400.
    - The error body follows the existing API error contract: `{ "error": { "code": "STRING", "message": "STRING" } }`.
    - Invalid input does not result in a database lookup or disclose database details.

12. **Return not found for an unknown product**

    As an API consumer, I want a valid but unknown product id to return not found, so that the FE can distinguish an unavailable product from a request failure.

    ```gherkin
    Feature: Product Detail API
      Scenario: Request a product that does not exist
        Given the product id is a valid Guid with no matching product
        When the client requests the product detail endpoint
        Then the API returns 404 with the standard JSON error shape
    ```

    **Acceptance Criteria**
    - A valid Guid that does not match a product returns 404.
    - The error body follows the existing API error contract.
    - The endpoint does not return an empty product object or a success-shaped fallback.

13. **Fetch product details without N+1 queries**

    As the Kartly API, I want product details fetched with one product-row lookup, so that detail requests avoid unnecessary database calls.

    ```gherkin
    Feature: Product Detail API
      Scenario: Fetch a product without N+1 queries
        Given a product detail request is received
        When the repository loads the matching product
        Then the repository retrieves the product and required detail data without per-field or per-item queries
        And the API maps the result to response DTOs
    ```

    **Acceptance Criteria**
    - The repository retrieves the product by `id` and resolves its category name in a bounded query without N+1 queries.
    - The endpoint returns only mapped response DTOs.
    - The response remains one flat product object with no nested or related-data collections.

## Later Features

- Multiple-image gallery.
- Size chart.
- Pincode delivery check.
- Offers and offer terms.
- Payment and return information.
- Customer review list and review text.
- Product code.
- Seller/supplier information.
- Specification rows.

## Open Questions

- None.
