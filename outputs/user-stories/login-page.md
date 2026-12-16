# Login Page

## FE

### 1. Returning to checkout after choosing Login Now

As a customer viewing checkout, I want Login Now to open the login page while preserving checkout as my return destination, so that I can continue shopping after signing in.

```gherkin
Feature: Existing-user sign-in
  Scenario: Open login from checkout
    Given I am viewing the checkout page
    When I select "Login Now"
    Then I am taken to "/login"
    And "/checkout" is preserved as my return destination
```

#### Acceptance Criteria

- Given I am on checkout, when I select `Login Now`, then the browser navigates to `/login`.
- Given I arrived at `/login` using `Login Now` from checkout, when sign-in succeeds, then I am returned to `/checkout`.

#### Open Questions

- None.

### 2. Rendering and validating the login form

As a customer with an existing account, I want a focused login form, so that I can enter my email and password to sign in.

```gherkin
  Scenario: Render the login page
    Given I navigate to "/login"
    When the page loads
    Then I see the site header and no footer
    And I see a gradient wordmark containing "Kartly" and the exact personalization token "stylishlisy"
    And I see an email field
    And I see a password field
    And I see a "Login" button

  Scenario: Require both login fields
    Given I am viewing the login page
    When I submit with the email or password empty
    Then I see an inline validation error
    And the credentials are not submitted

  Scenario: Reject an email value with an invalid shape
    Given I am viewing the login page
    When I submit an email value that is not in email format
    Then I see an inline email validation error
    And the credentials are not submitted
```

#### Acceptance Criteria

- Given `/login` loads, then the standard site header is visible and the footer is absent.
- Given `/login` loads, then the gradient wordmark shows `Kartly` and the personalization token spelled exactly `stylishlisy`, which the frontend fills at runtime.
- Given `/login` loads, then the email field, password field, and `Login` button are visible in that order.
- Given either required field is empty, when the customer submits, then an inline validation error is shown and no login request is sent.
- Given the email value is not in email format, when the customer submits, then an inline email validation error is shown and no login request is sent.

#### Open Questions

- What runtime value should replace `stylishlisy` for a customer who has not signed in yet?
- What exact validation-error copy should the form display?

### 3. Submitting credentials and handling the result

As a customer with an existing account, I want clear feedback when I submit my credentials, so that I know whether sign-in succeeded.

```gherkin
  Scenario: Show a loading state while signing in
    Given I have entered a valid email-shaped value and a password
    When I submit the login form
    Then a loading state is shown
    And the "Login" button is disabled until the request completes

  Scenario: Return to checkout after successful sign-in from checkout
    Given I arrived at "/login" from checkout using "Login Now"
    And my credentials are correct
    When the login request succeeds
    Then I am redirected to "/checkout"

  Scenario: Go to the landing page after direct successful sign-in
    Given I navigated directly to "/login"
    And my credentials are correct
    When the login request succeeds
    Then I am redirected to the landing page

  Scenario: Show an inline error for rejected credentials
    Given I am viewing the login page
    And my credentials are rejected
    When the login request completes
    Then an inline invalid-credentials error is shown
    And I remain on "/login"
```

#### Acceptance Criteria

- Given valid-shaped values are submitted, then a loading state appears and the `Login` button is disabled until the request completes.
- Given sign-in succeeds after arrival from checkout, then the customer is redirected to `/checkout`.
- Given sign-in succeeds after direct navigation to `/login`, then the customer is redirected to the landing page.
- Given credentials are rejected, then an inline error is shown and the customer remains on `/login`.

#### Open Questions

- After rejected credentials, should the email and password fields be cleared or retain their values?

## BE

### 1. Verifying existing-user credentials

As a customer with an existing account, I want the API to verify my email and password, so that only valid credentials are accepted for sign-in.

```gherkin
  Scenario: Return the existing user for correct credentials
    Given an existing user has registered credentials
    When I submit the matching email and password to the login endpoint
    Then the endpoint returns that user
    And the user id is a Guid string

  Scenario: Reject an email that is not associated with a user
    Given no existing user has the submitted email
    When I submit the email and a password to the login endpoint
    Then the endpoint returns the generic invalid-credentials error

  Scenario: Reject an incorrect password
    Given an existing user has the submitted email
    And the submitted password does not match that user's password
    When I submit the credentials to the login endpoint
    Then the endpoint returns the same generic invalid-credentials error as for an unknown email
```

#### Acceptance Criteria

- Given an existing user's email and password are correct, when credentials are submitted, then the response contains that user.
- Given the successful response contains a user id, then the id is a Guid string.
- Given an email is unknown or a password is incorrect, then both cases return the same generic invalid-credentials response and do not reveal which value was incorrect.
- Given credentials are rejected, then no user data is returned.

#### Open Questions

- What HTTP method and route should the login endpoint use?
- What request and successful-user response fields should the endpoint expose?
- What status code and error-body shape should represent invalid credentials?
- How will the first existing user be provisioned when registration is out of scope?

### 2. Rejecting malformed login input

As an API client, I want malformed login input rejected consistently, so that only well-formed credentials are evaluated.

```gherkin
  Scenario: Reject malformed email input
    Given the login request contains an email value that is not in email format
    When the request is submitted
    Then the endpoint returns HTTP 400

  Scenario: Reject missing credential fields
    Given the login request omits the email or password
    When the request is submitted
    Then the endpoint returns HTTP 400
```

#### Acceptance Criteria

- Given the email is missing or is not in email format, when the request is submitted, then the endpoint returns HTTP 400.
- Given the password is missing, when the request is submitted, then the endpoint returns HTTP 400.
- Given malformed input is rejected, then credential verification is not performed.

#### Open Questions

- None.

## Later Features

- Registration
- Forgot password
- Social login
- Email verification
- Real sessions or tokens
