const { test, expect } = require('@playwright/test');
const { SauceDemoApp } = require('../pages/saucedemo.page');

const username = 'standard_user';
const password = 'secret_sauce';

async function login(page, user = username, pass = password) {
  const app = new SauceDemoApp(page);
  await app.login.open();
  await app.login.signIn(user, pass);
  await expect(page).toHaveURL(/inventory\.html$/);
  return app;
}

async function enterCheckoutInformation(app) {
  await app.checkout.enterInformation('Alex', 'Tester', '12345');
  await app.checkout.continue();
}

test.describe('End-to-end scenarios', () => {
  test('E2E 1 - complete a purchase from login through order confirmation', async ({ page }) => {
    const app = await login(page);
    await app.inventory.addProduct('Sauce Labs Backpack');
    await app.inventory.openCart();
    await app.cart.checkout();
    await enterCheckoutInformation(app);

    await expect(app.checkout.item('Sauce Labs Backpack')).toBeVisible();
    await app.checkout.finish();
    await expect(app.orderComplete.confirmation).toBeVisible();
  });

  test('E2E 2 - sort the inventory by price from low to high', async ({ page }) => {
    const app = await login(page);
    await app.inventory.sortBy('lohi');

    const prices = await app.inventory.prices.allTextContents();
    expect(prices).toEqual(['$7.99', '$9.99', '$15.99', '$15.99', '$29.99', '$49.99']);
  });

  test('E2E 3 - open product details, add the item, and return to products', async ({ page }) => {
    const app = await login(page);
    await app.inventory.openProductDetails('Sauce Labs Backpack');
    await expect(app.productDetails.description).toBeVisible();
    await app.productDetails.addToCart();
    await expect(app.productDetails.removeButton).toBeVisible();
    await app.productDetails.backToProducts();
    await expect(page.getByText('Products', { exact: true })).toBeVisible();
  });

  test('E2E 4 - log out and return to the login form', async ({ page }) => {
    const app = await login(page);
    await app.inventory.logout();

    await expect(app.login.form).toBeVisible();
    await expect(page).toHaveURL('/');
  });

  test('E2E 5 - verify order totals for two products at checkout', async ({ page }) => {
    const app = await login(page);
    await app.inventory.addProduct('Sauce Labs Backpack');
    await app.inventory.addProduct('Sauce Labs Bike Light');
    await app.inventory.openCart();
    await app.cart.checkout();
    await enterCheckoutInformation(app);

    await expect(app.checkout.summaryLine('Item total:', '$39.98')).toBeVisible();
    await expect(app.checkout.summaryLine('Tax:', '$3.20')).toBeVisible();
    await expect(app.checkout.summaryLine('Total:', '$43.18')).toBeVisible();
  });
});

test('Integration 1 - cart contents and badge stay in sync across inventory and cart', async ({ page }) => {
  const app = await login(page);
  await app.inventory.addProduct('Sauce Labs Backpack');
  await app.inventory.addProduct('Sauce Labs Bike Light');

  await expect(app.inventory.cartBadge(2)).toBeVisible();
  await app.inventory.openCart();
  await expect(app.cart.item('Sauce Labs Backpack')).toBeVisible();
  await expect(app.cart.item('Sauce Labs Bike Light')).toBeVisible();
  await expect(app.inventory.cartBadge(2)).toBeVisible();
});

test('Component-focused 1 - product card updates its action and cart count when added', async ({ page }) => {
  const app = await login(page);
  const backpackCard = app.inventory.productCard('Sauce Labs Backpack');

  await expect(backpackCard.getByRole('button', { name: 'Add to cart' })).toBeVisible();
  await backpackCard.getByRole('button', { name: 'Add to cart' }).click();

  await expect(backpackCard.getByRole('button', { name: 'Remove' })).toBeVisible();
  await expect(app.inventory.cartBadge(1)).toBeVisible();
});

test('Negative 1 - reject an unknown username and show the login error', async ({ page }) => {
  const app = new SauceDemoApp(page);
  await app.login.open();
  await app.login.signIn('unknown_user', password);

  await expect(app.login.error).toContainText(
    'Epic sadface: Username and password do not match any user in this service',
  );
  await expect(page).toHaveURL('/');
});
