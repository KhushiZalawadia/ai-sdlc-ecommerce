## Kartly Header Placeholders

As a Kartly customer, I want to see the ecommerce header layout placeholders so I can recognize the brand and the areas reserved for shopping tools.

```gherkin
Feature: Kartly header placeholders
  Scenario: View the header placeholder layout
    Given I am viewing the Kartly website
    When the page header is displayed
    Then I see a brand logo placeholder using "K"
    And I see non-interactive category placeholders for "MEN", "WOMEN", "KIDS", "HOME", "BEAUTY", "GENZ", and "STUDIO"
    And the "STUDIO" placeholder includes a "NEW" marker
    And I see a search placeholder and placeholders for "Profile", "Wishlist", and "Bag"
    And none of the placeholders is a link or triggers navigation
```

### Acceptance Criteria

- The header includes a logo placeholder with "K", not "M".
- The category placeholders are labeled MEN, WOMEN, KIDS, HOME, BEAUTY, GENZ, and STUDIO.
- The STUDIO placeholder includes the NEW marker shown in the design.
- Search, Profile, Wishlist, and Bag placeholders are present.
- Header placeholders are non-interactive; they are not links and do not trigger navigation.

### Open Questions

- None.