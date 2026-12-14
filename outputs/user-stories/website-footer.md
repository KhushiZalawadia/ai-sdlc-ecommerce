## Website Footer

As a website visitor, I want to find useful shopping, customer service, and company information in the footer so I can access it from the bottom of the website.

```gherkin
Feature: Website footer
  Scenario: View footer information
    Given I am viewing a page on the website
    When I reach the footer
    Then I see an "Online Shopping" section with items for Men, Women, Kids, Home, Beauty, Genz, Gift Cards, and Kartly Insider
    And I see a "Useful Links" section with items for Blog, Careers, Site Map, Corporate Information, Whitehat, Cleartrip, and Kartly Global
    And I see a "Customer Policies" section with items for Contact Us, FAQ, T&C, Terms Of Use, Track Orders, Shipping, Cancellation, Privacy policy, Grievance Redressal, FSSAI Food Safety Connect app, and Dark Pattern Self Audit Certification
    And I see an "Experience Kartly app on mobile" section with Google Play and App Store badges
    And I see a "Keep in touch" section with social media icons that visually match the design reference and follow the website's established icon conventions
    And I see notices for the 100% original guarantee and returns within 14 days of receiving an order
    And I see a "Popular Searches" section with items for Makeup, Dresses For Girls, T-Shirts, Sandals, Headphones, Babydolls, Blazers For Men, Handbags, Ladies Watches, Bags, Sport Shoes, Reebok Shoes, Puma Shoes, Boxers, Wallets, Tops, Earrings, Fastrack Watches, Kurtis, Nike, Smart Watches, Titan Watches, Designer Blouse, Gowns, Rings, Cricket Shoes, Forever 21, Eye Makeup, Photo Frames, Punjabi Suits, Bikini, Kartly Fashion Show, Lipstick, Saree, Watches, Dresses, Lehenga, Nike Shoes, Goggles, Bras, Suit, Chinos, Shoes, Adidas Shoes, Woodland Shoes, Jewellery, and Designers Sarees
    And I see a contact notice, copyright notice, and "A Flipkart company" text at the bottom of the footer

  Scenario: Footer items do not navigate
    Given I am viewing the footer
    When I select a footer text item, app badge, or social media icon
    Then I remain on the current page
    And no new tab or window opens

  Scenario: View the footer on different device sizes
    Given I am viewing the website on a desktop, tablet, or mobile device
    When I reach the footer
    Then the footer content adapts to fit the screen without clipping or overlapping
```

### Acceptance Criteria

- The footer displays the sections, labels, notices, badges, and icons shown in the design reference.
- Footer text items, app badges, and social media icons have no destinations and do not navigate or open a new tab or window when selected.
- Social media icons visually match the design reference and follow the website's established icon conventions.
- Footer content is static and does not depend on information fetched from an API.
- The footer includes the popular search terms, contact notice, copyright notice, and company attribution shown in the design.
- The footer adapts to desktop, tablet, and mobile screen sizes without clipping or overlapping.

### Open Questions

- None.
