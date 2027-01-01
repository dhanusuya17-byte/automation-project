# SauceDemo browser tests

Playwright Test is configured for Chromium against the public SauceDemo site. The explored flow is login, a six-item product catalog, product details, cart, checkout information, order overview, and order confirmation. The login page lists `standard_user` and the shared demo password `secret_sauce`; tests use the public demo account only.

## Setup

```powershell
npm.cmd install
npx.cmd playwright install chromium
```

## Run

```powershell
npm.cmd test
npm.cmd run test:headed
npm.cmd run test:ui
npm.cmd run report
npm.cmd run allure:generate
npm.cmd run allure:open
```

Test runs also write Allure result files to `allure-results`. Generate the HTML report after a run with `npm.cmd run allure:generate`; the report is written to `allure-report`. Allure Report 3 is used so report generation requires Node.js, not a separate Java installation.

## Scenarios and locators

- Page objects for login, inventory, product details, cart, and checkout are in `pages/saucedemo.page.js`; tests use these to keep actions and UI locators organized.
- **End-to-end (5):** complete purchase, sort by price, inspect/add from product details, logout, and validate two-item checkout totals.
- **Integration (1):** verify selected products and cart badge across inventory and cart pages.
- **Component-focused UI (1):** scope locators to the backpack product card and verify its Add to cart/Remove state and cart count.
- **Negative (1):** reject an unknown username and verify the login error.

Tests primarily use accessible role/name locators (`getByRole`, `getByText`) and a scoped `.inventory_item` container for product-card actions. The public site does not expose its component source, so the component-focused check exercises one UI component in the browser; it is not an isolated Playwright Component Testing (CT) mount.
