# Add to Bag, Bag Counter, and Checkout

This feature extends the product detail page. Its successful Add to Bag behavior supersedes the earlier Product Detail Page story's disabled Add to Bag control. Wishlist remains non-functional.

## Product-Option Rule

**Validation is per product, not per category.** A product requires a selection for each option group it actually exposes:

- A non-empty `colors[]` requires one selected colour.
- An apparel product requires one selected size when `sizes[]` is non-empty, except when `sizes[]` is exactly `["One Size"]`.
- Non-apparel products expose colour only; any size data does not create a size group.
- A product with no required option groups can be added without a selection.
- Apparel products may have size only or both size and colour. Apparel products do not have colour without size.

## FE

1. **Add a product only after selecting its required options**

   As a customer, I want Add to Bag to validate the options supplied by the specific product, so that I do not add an incomplete product variant.

   ```gherkin
   Feature: Add to Bag
     Scenario: Show the default Add to Bag label
       Given a product detail page has loaded
       When I view the Add to Bag button
       Then its label is "ADD TO BAG"

     Scenario: Block an add when colour is unselected for a product with both options
       Given the product has non-empty colors and sizes
       And I have selected a size but no colour
       When I select "ADD TO BAG"
       Then the product is not added
       And a colour-required error appears above the colour chips
       And the colour option group shakes
       And no success notification appears
       And the button label remains "ADD TO BAG"

     Scenario: Block an add when size is unselected for a product with both options
       Given the product has non-empty colors and sizes
       And I have selected a colour but no size
       When I select "ADD TO BAG"
       Then the product is not added
       And a size-required error appears above the size chips
       And the size option group shakes
       And no success notification appears
       And the button label remains "ADD TO BAG"

     Scenario: Block an add when size is unselected for a size-only apparel product
       Given the product is apparel
       And the product has an empty colors array and non-empty sizes other than ["One Size"]
       And I have not selected a size
       When I select "ADD TO BAG"
       Then the product is not added
       And a size-required error appears above the size chips
       And the size option group shakes
       And no success notification appears

     Scenario: Block an add when colour is unselected for a colour-only non-apparel product
       Given the product is non-apparel
       And the product has non-empty colors
       And no size option group is displayed
       And I have not selected a colour
       When I select "ADD TO BAG"
       Then the product is not added
       And a colour-required error appears above the colour chips
       And the colour option group shakes
       And no success notification appears

     Scenario: Add a product with both required options selected
       Given the product has non-empty colors and sizes
       And I have selected one colour and one size
       When I select "ADD TO BAG"
       Then the bag receives the product with the selected colour and size

     Scenario: Add a size-only apparel product with its size selected
       Given the product is apparel
       And the product has an empty colors array and non-empty sizes other than ["One Size"]
       And I have selected one supplied size
       When I select "ADD TO BAG"
       Then the bag receives the product with the selected size and no colour

     Scenario: Add a colour-only non-apparel product with its colour selected
       Given the product is non-apparel
       And the product has non-empty colors
       And I have selected one supplied colour
       When I select "ADD TO BAG"
       Then the bag receives the product with the selected colour and no size

     Scenario: Add a product with no required options
       Given the product has no supplied colour options
       And the product has no applicable size options
       When I select "ADD TO BAG"
       Then the bag receives the product without an option selection
   ```

   ### Acceptance Criteria

   - Given a product detail page has loaded, when the Add to Bag control is shown, then the default label is exactly `ADD TO BAG`.
   - Given a product has both required groups and colour is missing, when Add to Bag is selected, then only the colour group is flagged and the product is not added.
   - Given a product has both required groups and size is missing, when Add to Bag is selected, then only the size group is flagged and the product is not added.
   - Given a size-only apparel product has no selected size, when Add to Bag is selected, then the product is not added.
   - Given a colour-only non-apparel product has no selected colour, when Add to Bag is selected, then the product is not added.
   - Given all required groups are selected, when Add to Bag is selected, then the product and its selected options are added.
   - Given no option group is required, when Add to Bag is selected, then the product is added without a selection.
   - Given a product is added, then its `productId` is the Guid string from the detail response and its optional selected colour/size values are the selected values, not inferred values.

   ### Open Questions

   - None.

2. **Correct option errors and select one value per group**

   As a customer, I want an option error to clear when I make the required selection, so that I can correct an incomplete product and add it.

   ```gherkin
   Feature: Add to Bag option feedback
     Scenario: Clear a colour error after colour selection
       Given a colour-required error and shake are shown
       When I select one supplied colour
       Then the colour error disappears
       And the colour group stops shaking
       And the selected colour is visibly selected

     Scenario: Clear a size error after size selection
       Given a size-required error and shake are shown
       When I select one supplied size
       Then the size error disappears
       And the size group stops shaking
       And the selected size is visibly selected

     Scenario: Keep one value selected per option group
       Given I have selected one supplied colour and one supplied size
       When I select a different supplied colour and size
       Then only the newly selected colour is selected in the colour group
       And only the newly selected size is selected in the size group
   ```

   ### Acceptance Criteria

   - Given Add to Bag is blocked by a missing required option, when the customer selects a supplied value in that group, then that group's red error text clears and its shake/jiggle stops.
   - Given an option group contains supplied values, when the customer selects a value, then exactly one value is selected in that group.
   - Given the customer changes a selected value, then the new value replaces the old selection without changing selections in the other group.
   - Given one or more required groups are still unselected, then correcting one group does not add the product or show a success notification until every required group is selected and Add to Bag is selected again.

   ### Open Questions

   - None.

3. **Confirm a successful add and show the bag count**

   As a customer, I want confirmation when a product is added, so that I can see the bag has been updated.

   ```gherkin
   Feature: Bag feedback
     Scenario: Confirm a newly added product
       Given I have selected every required product option, or the product requires none
       When I select "ADD TO BAG"
       Then the button label changes to "GO TO BAG ->"
       And the header bag counter shows the total number of units in the bag
       And a success notification appears
       And all option errors and shake states are cleared

     Scenario: Increase quantity when the same selected variant is added again
       Given the same product and selected option combination is already in the bag
       When that product and option combination is added again
       Then its bag quantity increases by one
       And the header counter increases by one
       And the notification says "You have this item in your bag and we have increased the quantity by 1"
   ```

   ### Acceptance Criteria

   - Given an add succeeds, then the detail-page button label changes from `ADD TO BAG` to `GO TO BAG ->`.
   - Given an add succeeds, then the header Bag counter equals the sum of item quantities in the bag; it is not the number of add clicks.
   - Given one item is added, then the total item count increases by one. Adding the same product with the same selected options again increases that variant's quantity and the total by one.
   - Given an add succeeds, then all colour/size errors and shake states are cleared.
   - Given a new bag item is added, then a small confirmation toast appears below the header at the upper-right of the page, with centered bold white text on a dark background, and says `Added to your bag`.
   - Given the same selected variant is already in the bag, then the toast says `You have this item in your bag and we have increased the quantity by 1`.
   - Given the toast is shown, then it fades after the approved display duration.
   - Given an add is blocked by validation, then the button label and counter remain unchanged and no success toast appears.

   ### Open Questions

   - How long should the success toast remain visible before fading?
   - If a product is added with a different colour or size from an existing bag entry, should it appear as a separate line item? The reference only establishes quantity increase for the same selected variant.

4. **Open the bag from the product page**

   As a customer, I want the successful Add to Bag button to take me to my bag, so that I can continue to checkout.

   ```gherkin
   Feature: Go to Bag
     Scenario: Navigate from a successfully added product
       Given the product was added successfully
       And the button label is "GO TO BAG ->"
       When I select the button
       Then I navigate to the checkout page
       And the checkout page shows the current bag contents
   ```

   ### Acceptance Criteria

   - Given the current product was successfully added, when the customer selects `GO TO BAG ->`, then the checkout page opens.
   - Given the product was not added, then the button remains `ADD TO BAG` and does not navigate to checkout.

   ### Open Questions

   - None.

5. **Review bag contents on the checkout page**

   As a customer, I want to review the products in my bag and their total, so that I can check the order contents before any later checkout steps.

   ```gherkin
   Feature: Bag review
     Scenario: View the three-stage checkout header
       Given I have opened the checkout page
       When the page is displayed
       Then I see a three-part stage bar in order: "BAG", "ADDRESS", and "PAYMENT"

     Scenario: View the products and bag total
       Given my bag contains one or more products
       When the checkout page is displayed
       Then I see each bag line's product image, product name, selected colour or size when present, and price
       And I see a summary and merchandise total
       And no payment, shipping, or tax calculation is shown
   ```

   ### Acceptance Criteria

   - Given the checkout page is open, then its top area shows exactly three ordered stages labelled `BAG`, `ADDRESS`, and `PAYMENT`.
   - Given the bag contains items, then each line shows its image, name, selected colour and/or size when applicable, quantity, and item price.
   - Given the bag contains items, then the summary shows a merchandise total equal to the sum of item price multiplied by quantity.
   - The checkout page does not calculate or display shipping charges, taxes, payment amounts, coupons, or order placement.
   - The checkout page uses Kartly's existing pink/purple palette, typography, and font weights.

   ### Open Questions

   - Should the checkout page display an empty-bag state if opened directly with no bag items?

6. **Return to shopping without losing the current bag**

   As a customer, I want to leave the checkout page and continue shopping, so that I can browse more products without losing my current bag.

   ```gherkin
   Feature: Continue shopping
     Scenario: Return from checkout to shopping
       Given I have bag items and am viewing the checkout page
       When I select "Continue shopping"
       Then I return to the shopping experience
       And the bag items and their selected options remain available in the current app session

     Scenario: Restore a guest bag after a page refresh
       Given I have bag items and am not logged in
       When I refresh the page
       Then my bag items, quantities, and selected options are restored from frontend persistence

     Scenario: Keep a signed-in user's bag in frontend and backend persistence
       Given I am logged in and have bag items
       When I refresh the page
       Then my bag items, quantities, and selected options are restored in the frontend
       And the same user's bag is persisted in the backend
   ```

   ### Acceptance Criteria

   - Given the checkout page is open, then it provides a way to return to the shopping experience.
   - Given the customer returns to shopping without refreshing the page, then existing bag entries, quantities, and selected options remain intact.
   - Given a guest has bag items, when the page is refreshed, then the frontend restores the bag, including quantities and selected options.
   - Given a signed-in customer has bag items, when the page is refreshed, then the frontend restores the bag and the backend retains the same bag for that user.

   ### Open Questions

   - None.

7. **Preserve product detail recovery behavior**

   As a customer, I want product detail recovery and image fallback behavior to remain available, so that adding a product does not break the existing detail experience.

   ```gherkin
   Feature: Product detail recovery
     Scenario: Retry a failed detail request
       Given the product detail request has failed
       When I select retry
       Then the page requests the same product Guid again

     Scenario: Keep the image fallback when the image fails
       Given the product detail image cannot load
       When the image error is detected
       Then the established product image fallback is displayed
       And product options and bag controls remain available
   ```

   ### Acceptance Criteria

   - Given a product detail request fails, when the customer selects retry, then the same `productId` is requested again.
   - Given the product image fails, then the existing fallback is shown and the remaining product details remain visible.
   - Given colour and size options are displayed, then selecting them continues to use the per-product selection rules in Story 1.

   ### Open Questions

   - The brief mentions a "Filter action" on the detail page, but the current detail-page requirements define option chips, not a filter control. Does this refer to selecting colour/size options, or is a separate filter action intended?

## BE

8. **Vary seeded apparel options without adding products**

   As the Kartly catalog owner, I want existing apparel products to include size-only variants, so that the frontend can verify per-product option requirements against real catalogue data.

   ```gherkin
   Feature: Seeded product option variation
     Scenario: Provide size-only apparel examples in every apparel category
       Given the seeded catalogue contains apparel products in each apparel category
       When the approved option-data update is applied
       Then at least one existing product in every apparel category has colors equal to []
       And each such product has a non-empty sizes array other than ["One Size"]
       And no apparel product has non-empty colors without applicable sizes
       And no new product row is inserted

     Scenario: Preserve non-apparel colour-only options
       Given the seeded catalogue contains non-apparel products
       When the approved option-data update is applied
       Then each non-apparel product retains colors for colour chips
       And its sizes data remains ["One Size"]
       And the frontend does not show a size option group for it
   ```

   ### Acceptance Criteria

   - Given the apparel categories are `Kids Wear`, `Men's Footwear`, `Women's Footwear`, `Office Wear`, `Men's Ethnic Wear`, `Men's Activewear`, `Women's Activewear`, `Ethnic Wear`, `Casual Wear`, `Western Wear`, `Sportswear`, `Loungewear`, `Size-Inclusive Styles`, and `Inclusive Styles`, when the option-data update is applied, then at least one existing product per category has `colors: []` and a non-empty applicable `sizes[]`.
   - Given any apparel product has non-empty `colors[]`, then it also has applicable `sizes[]`; apparel data does not create a colour-only product.
   - Given an apparel product has `sizes: ["One Size"]`, then it is treated as having no applicable size selection.
   - Given a non-apparel product, then its seeded data retains `sizes: ["One Size"]` and non-empty colour options; the frontend displays colour chips only.
   - The update changes option data on existing product rows only; it inserts no new product rows and preserves the catalogue's existing product count.
   - API responses continue to use Guid-string IDs, short field names, omitted absent optional scalars, and arrays as `[]`, never `null`.

   ### Open Questions

   - None.

9. **Persist bags in the frontend and for signed-in users in the backend**

   As a customer, I want my bag persisted in the frontend and, when I am logged in, in the backend for my account, so that it remains available after a page refresh.

   ```gherkin
   Feature: Bag persistence

     Scenario: Persist a guest bag in the frontend
       Given I am not logged in and have bag items
       When the bag changes
       Then the frontend persists the bag for restoration after a page refresh
       And the backend does not persist the guest bag

     Scenario: Persist a signed-in user's bag in both places
       Given I am logged in and have bag items
       When the bag changes
       Then the frontend persists the bag for restoration after a page refresh
       And the backend persists the bag associated with my user account

     Scenario: Keep a signed-in user's bag private to that account
       Given my bag is persisted in the backend
       When I retrieve my bag while logged in
       Then I receive only the bag associated with my user account
   ```

   ### Acceptance Criteria

   - Given a customer is not logged in, when the bag changes, then the FE persists it so it can be restored after refresh; the BE does not persist the guest bag.
   - Given a customer is logged in, when the bag changes, then the FE persists it and the BE persists the same bag against that user's account.
   - Given a signed-in user's bag is retrieved, then it is isolated to that user and does not expose another user's bag.
   - The BE contract must support storing and retrieving a signed-in user's bag; endpoint paths, request/response shapes, and authentication details are covered by the login story.

   ### Open Questions

   - Guest-to-account bag merge behavior and the detailed BE bag API contract are deferred to the login story.

## Decide Now

1. **Bag persistence: Yes.** The FE persists the bag across refresh for all customers. For signed-in customers, the same user's bag is persisted in both the FE and BE; guest bags are FE-only.
2. **Refresh behavior: Yes.** A customer's bag survives a page refresh; signed-in customers also retain their bag in the BE.
3. **Checkout stage labels: Yes.** The labels in order are `BAG`, `ADDRESS`, and `PAYMENT`.

## Later Features

- Real checkout payment and order placement.
- Item quantity editing.
- Item removal from the bag.
- Functional Wishlist.
- Shipping, delivery estimation, coupon application, and tax calculations.
