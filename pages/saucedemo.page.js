const { createSauceDemoLocators } = require('../locators/saucedemo.locators');

class LoginPage {
  constructor(page) {
    this.page = page;
    this.locators = createSauceDemoLocators(page).login;
  }

  get form() {
    return this.locators.form;
  }

  get error() {
    return this.locators.error;
  }

  async open() {
    await this.page.goto('/');
  }

  async signIn(username, password) {
    await this.locators.username.fill(username);
    await this.locators.password.fill(password);
    await this.locators.submit.click();
  }
}

class InventoryPage {
  constructor(page) {
    this.page = page;
    this.locators = createSauceDemoLocators(page).inventory;
  }

  get prices() {
    return this.page.locator('.inventory_item_price');
  }

  productCard(name) {
    return this.locators.productCard(name);
  }

  async addProduct(name) {
    await this.productCard(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async openProductDetails(name) {
    await this.productCard(name)
      .getByRole('button', { name: `View details for ${name}` })
      .first()
      .click();
  }

  async sortBy(value) {
    await this.locators.sort.selectOption(value);
  }

  cartBadge(count) {
    const itemLabel = count === 1 ? 'item' : 'items';
    return this.page.getByRole('button', { name: `Cart, ${count} ${itemLabel}` });
  }

  async openCart() {
    await this.locators.cartButton.click();
  }

  async logout() {
    await this.locators.openMenu.click();
    await this.page.getByRole('button', { name: 'Logout' }).click();
  }
}

class ProductDetailsPage {
  constructor(page) {
    this.page = page;
    this.root = page.locator('.inventory_details');
  }

  get description() {
    return this.root.getByText('carry.allTheThings()', { exact: false });
  }

  get removeButton() {
    return this.root.getByRole('button', { name: 'Remove' });
  }

  async addToCart() {
    await this.root.getByRole('button', { name: 'Add to cart' }).click();
  }

  async removeFromCart() {
    await this.root.getByRole('button', { name: 'Remove' }).click();
  }

  async backToProducts() {
    await this.page.getByRole('button', { name: 'Back to products' }).click();
  }
}

class CartPage {
  constructor(page) {
    this.page = page;
    this.locators = createSauceDemoLocators(page).cart;
  }

  item(name) {
    return this.page.getByText(name, { exact: true });
  }

  async checkout() {
    await this.locators.checkout.click();
  }
}

class CheckoutPage {
  constructor(page) {
    this.page = page;
    this.locators = createSauceDemoLocators(page).checkout;
  }

  item(name) {
    return this.page.getByText(name, { exact: true });
  }

  async enterInformation(firstName, lastName, postalCode) {
    await this.locators.firstName.fill(firstName);
    await this.locators.lastName.fill(lastName);
    await this.locators.postalCode.fill(postalCode);
  }

  async continue() {
    await this.locators.continue.click();
  }

  summaryLine(label, value) {
    return this.page.getByText(`${label} ${value}`, { exact: true });
  }

  async finish() {
    await this.locators.finish.click();
  }
}

class OrderCompletePage {
  constructor(page) {
    this.confirmation = page.getByText('Thank you for your order!');
  }
}

class SauceDemoApp {
  constructor(page) {
    this.login = new LoginPage(page);
    this.inventory = new InventoryPage(page);
    this.productDetails = new ProductDetailsPage(page);
    this.cart = new CartPage(page);
    this.checkout = new CheckoutPage(page);
    this.orderComplete = new OrderCompletePage(page);
  }
}

module.exports = { SauceDemoApp };
