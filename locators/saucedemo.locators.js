function createSauceDemoLocators(page) {
  return {
    login: {
      form: page.getByRole('form', { name: 'Login' }),
      username: page.getByRole('textbox', { name: 'Username' }),
      password: page.getByRole('textbox', { name: 'Password' }),
      submit: page.getByRole('button', { name: 'Login' }),
      error: page.locator('[data-test="error"]'),
    },
    inventory: {
      sort: page.getByRole('combobox', { name: 'Sort products' }),
      cartButton: page.getByRole('button', { name: /Cart/ }),
      openMenu: page.getByRole('button', { name: 'Open Menu' }),
      productCard(name) {
        return page.locator('.inventory_item').filter({ hasText: name });
      },
      productDetails(name) {
        return page.getByRole('button', { name: `View details for ${name}` });
      },
    },
    cart: {
      checkout: page.getByRole('button', { name: 'Checkout' }),
      continueShopping: page.getByRole('button', { name: 'Continue Shopping' }),
      remove: page.getByRole('button', { name: 'Remove' }),
    },
    checkout: {
      firstName: page.getByRole('textbox', { name: 'First Name' }),
      lastName: page.getByRole('textbox', { name: 'Last Name' }),
      postalCode: page.getByRole('textbox', { name: 'Zip/Postal Code' }),
      continue: page.getByRole('button', { name: 'Continue' }),
      finish: page.getByRole('button', { name: 'Finish' }),
    },
    productActions: {
      addToCart: page.getByRole('button', { name: 'Add to cart' }),
      backToProducts: page.getByRole('button', { name: 'Back to products' }),
    },
  };
}

module.exports = { createSauceDemoLocators };
