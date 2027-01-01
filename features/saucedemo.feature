Feature: SauceDemo shopping
  As a SauceDemo customer
  I want to browse products and complete checkout
  So that I can purchase items from the store

  Background:
    Given I am logged in as "standard_user" with password "secret_sauce"

  Scenario: Purchase a backpack successfully
    When I add "Sauce Labs Backpack" to the cart
    And I proceed to checkout
    And I enter first name "Alex", last name "Tester", and postal code "12345"
    And I finish the order
    Then I should see the order confirmation

  Scenario: Sort products by price
    When I sort products by price from low to high
    Then products should be listed from lowest to highest price

  Scenario: Keep cart contents and badge in sync
    When I add "Sauce Labs Backpack" to the cart
    And I add "Sauce Labs Bike Light" to the cart
    And I open the cart
    Then the cart badge should show 2 items
    And I should see "Sauce Labs Backpack" in the cart
    And I should see "Sauce Labs Bike Light" in the cart

  Scenario: Reject an unknown username
    Given I am on the login page
    When I sign in as "unknown_user" with password "secret_sauce"
    Then I should see the invalid credentials message
