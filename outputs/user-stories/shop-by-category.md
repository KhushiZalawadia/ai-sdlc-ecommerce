## Shop by Category

As a visitor to the Kartly landing page, I want to browse category cards so I can explore the available shopping categories.

```gherkin
Feature: Shop by Category
  Scenario: View category cards
    Given I am viewing the Kartly landing page
    And category data has loaded
    When I view the "SHOP BY CATEGORY" section
    Then I see a card for each of these categories: "Kids Wear", "Men's Footwear", "Women's Footwear", "Bags, Belts & Wallets", "Office Wear", "Men's Ethnic Wear", "Home Decor", "Handbags", "Headphones & Speakers", "Jewellery", "Size-Inclusive Styles", "Inclusive Styles", "Ethnic Wear", "Casual Wear", "Men's Activewear", "Women's Activewear", "Western Wear", "Sportswear", "Loungewear", "Watches", "Grooming", and "Beauty & Makeup"
    And each category card shows its backend-supplied image, category name, and a "SHOP NOW" action

  Scenario: Show a discount badge when a discount is supplied
    Given I am viewing the "SHOP BY CATEGORY" section
    And a category has a backend-supplied discount text
    When its category card is displayed
    Then the card shows the backend-supplied discount text in the design's discount badge format

  Scenario: Omit a discount badge when no discount is supplied
    Given I am viewing the "SHOP BY CATEGORY" section
    And a category has no backend-supplied discount text
    When its category card is displayed
    Then the card shows its image, name, and "SHOP NOW" action without a discount badge

  Scenario: Select a category card without navigation
    Given I am viewing the "SHOP BY CATEGORY" section
    And a category card is displayed
    When I select the category card
    Then I remain on the Kartly landing page
    And no navigation occurs

  Scenario: Select SHOP NOW without navigation
    Given I am viewing the "SHOP BY CATEGORY" section
    And a category card is displayed with a "SHOP NOW" action
    When I select "SHOP NOW"
    Then I remain on the Kartly landing page
    And no navigation occurs

  Scenario: Show loading placeholders
    Given I am viewing the "SHOP BY CATEGORY" section
    And category data is loading
    When the card area is displayed
    Then I see skeleton cards with a shimmer or pulse animation

  Scenario: Show an empty state when category fetching fails
    Given I am viewing the "SHOP BY CATEGORY" section
    And fetching category data has failed
    When the card area is displayed
    Then the section title remains visible
    And the card area is replaced by a plain empty block with the centered text "No Data to load. Please try again later."
    And the empty block preserves the space the category cards would occupy

  Scenario: Show an empty state when no categories are returned
    Given I am viewing the "SHOP BY CATEGORY" section
    And category data has loaded with no categories
    When the card area is displayed
    Then the section title remains visible
    And the card area is replaced by a plain empty block with the centered text "No Data to load. Please try again later."
    And the empty block preserves the space the category cards would occupy

  Scenario: Fit category cards across viewport sizes
    Given I am a visitor viewing the "SHOP BY CATEGORY" section
    And category cards are displayed
    When I view the section at different viewport sizes
    Then the cards reduce in number per row and/or in card width and height as needed
    And all card content remains visible
    And the section does not create horizontal overflow or clipping
```

### Acceptance Criteria

- The landing page section is titled "SHOP BY CATEGORY" and displays cards for Kids Wear, Men's Footwear, Women's Footwear, Bags, Belts & Wallets, Office Wear, Men's Ethnic Wear, Home Decor, Handbags, Headphones & Speakers, Jewellery, Size-Inclusive Styles, Inclusive Styles, Ethnic Wear, Casual Wear, Men's Activewear, Women's Activewear, Western Wear, Sportswear, Loungewear, Watches, Grooming, and Beauty & Makeup.
- Each category card displays the backend-supplied category image and name, and a "SHOP NOW" action.
- A discount badge appears only when backend-supplied discount text is present.
- The discount badge displays the backend-supplied text in the design's presentation format, such as "50-70% OFF" or "UP TO 60% OFF", without calculating or deriving a value.
- Selecting a category card does not navigate anywhere.
- Selecting "SHOP NOW" does not navigate anywhere.
- While category data is loading, the card area displays skeleton cards with a shimmer or pulse animation.
- If fetching fails or returns no categories, the section title remains visible and the card area shows a plain empty block with centered text "No Data to load. Please try again later."; the block preserves the space the cards would occupy.
- Across viewport sizes, the cards reflow or resize so that all card content remains visible and the section has no horizontal overflow or clipping.

### Open Questions

- None.
