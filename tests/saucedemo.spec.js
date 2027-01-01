const { test, expect } = require('@playwright/test');

const username = 'standard_user';
const password = 'secret_sauce';

async function login(page, user = username, pass = password) {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Username' }).fill(user);
  await page.getByRole('textbox', { name: 'Password' }).fill(pass);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/inventory\.html$/);
}

function productCard(page, productName) {
  return page.locator('.inventory_item').filter({ hasText: productName });
}

async function addProduct(page, productName) {
  await productCard(page, productName).getByRole('button', { name: 'Add to cart' }).click();
}

async function enterCheckoutInformation(page) {
  await page.getByRole('textbox', { name: 'First Name' }).fill('Alex');
  await page.getByRole('textbox', { name: 'Last Name' }).fill('Tester');
  await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('12345');
  await page.getByRole('button', { name: 'Continue' }).click();
}

test.describe('End-to-end scenarios', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('E2E 1 - complete a purchase from login through order confirmation', async ({ page }) => {
    await addProduct(page, 'Sauce Labs Backpack');
    await page.getByRole('button', { name: /Cart/ }).click();
    await page.getByRole('button', { name: 'Checkout' }).click();
    await enterCheckoutInformation(page);

    await expect(page.getByText('Sauce Labs Backpack')).toBeVisible();
    await page.getByRole('button', { name: 'Finish' }).click();
    await expect(page.getByText('Thank you for your order!')).toBeVisible();
  });

  test('E2E 2 - sort the inventory by price from low to high', async ({ page }) => {
    await page.getByRole('combobox', { name: 'Sort products' }).selectOption('lohi');

    const prices = await page.locator('.inventory_item_price').allTextContents();
    expect(prices).toEqual(['$7.99', '$9.99', '$15.99', '$15.99', '$29.99', '$49.99']);
  });

  test('E2E 3 - open product details, add the item, and return to products', async ({ page }) => {
    await productCard(page, 'Sauce Labs Backpack')
      .getByRole('button', { name: 'View details for Sauce Labs Backpack' })
      .first()
      .click();
    await expect(page.getByText('carry.allTheThings()', { exact: false })).toBeVisible();
    await page.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.getByRole('button', { name: 'Remove' })).toBeVisible();
    await page.getByRole('button', { name: 'Back to products' }).click();
    await expect(page.getByText('Products', { exact: true })).toBeVisible();
  });

  test('E2E 4 - log out and return to the login form', async ({ page }) => {
    await page.getByRole('button', { name: 'Open Menu' }).click();
    await page.getByRole('button', { name: 'Logout' }).click();

    await expect(page.getByRole('form', { name: 'Login' })).toBeVisible();
    await expect(page).toHaveURL('/');
  });

  test('E2E 5 - verify order totals for two products at checkout', async ({ page }) => {
    await addProduct(page, 'Sauce Labs Backpack');
    await addProduct(page, 'Sauce Labs Bike Light');
    await page.getByRole('button', { name: /Cart/ }).click();
    await page.getByRole('button', { name: 'Checkout' }).click();
    await enterCheckoutInformation(page);

    await expect(page.getByText('Item total: $39.98')).toBeVisible();
    await expect(page.getByText('Tax: $3.20')).toBeVisible();
    await expect(page.getByText('Total: $43.18')).toBeVisible();
  });
});

test('Integration 1 - cart contents and badge stay in sync across inventory and cart', async ({ page }) => {
  await login(page);
  await addProduct(page, 'Sauce Labs Backpack');
  await addProduct(page, 'Sauce Labs Bike Light');

  await expect(page.getByRole('button', { name: 'Cart, 2 items' })).toBeVisible();
  await page.getByRole('button', { name: /Cart/ }).click();
  await expect(page.getByText('Sauce Labs Backpack')).toBeVisible();
  await expect(page.getByText('Sauce Labs Bike Light')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cart, 2 items' })).toBeVisible();
});

test('Component-focused 1 - product card updates its action and cart count when added', async ({ page }) => {
  await login(page);
  const backpackCard = productCard(page, 'Sauce Labs Backpack');

  await expect(backpackCard.getByRole('button', { name: 'Add to cart' })).toBeVisible();
  await backpackCard.getByRole('button', { name: 'Add to cart' }).click();

  await expect(backpackCard.getByRole('button', { name: 'Remove' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cart, 1 item' })).toBeVisible();
});

test('Negative 1 - reject an unknown username and show the login error', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Username' }).fill('unknown_user');
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page.getByText(
    'Epic sadface: Username and password do not match any user in this service',
  )).toBeVisible();
  await expect(page).toHaveURL('/');
});
