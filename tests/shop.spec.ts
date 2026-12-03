import { test, expect } from '@playwright/test';
import { SauceLoginPage, InventoryPage, CartPage, CheckoutPage } from '../pages/sauce';

test.use({ baseURL: 'https://www.saucedemo.com' });

test.describe('Shop', () => {
  test.beforeEach(async ({ page }) => {
    await new SauceLoginPage(page).goto();
  });

  test('standard user logs in and sees the product list', { tag: '@smoke' }, async ({ page }) => {
    await new SauceLoginPage(page).login('standard_user', 'secret_sauce');
    await expect(new InventoryPage(page).title).toHaveText('Products');
  });

  test('locked out user sees an error', { tag: '@regression' }, async ({ page }) => {
    const login = new SauceLoginPage(page);
    await login.login('locked_out_user', 'secret_sauce');
    await expect(login.error).toContainText('locked out');
  });

  test('adding an item updates the cart badge', { tag: '@regression' }, async ({ page }) => {
    await new SauceLoginPage(page).login('standard_user', 'secret_sauce');
    const inventory = new InventoryPage(page);
    await inventory.addBackpack.click();
    await expect(inventory.cartBadge).toHaveText('1');
  });

  const buyers = [
    { first: 'Asha', last: 'Rao', zip: '411001' },
    { first: 'Ravi', last: 'Kumar', zip: '560001' },
  ];

  for (const b of buyers) {
    test(`checkout completes for ${b.first}`, { tag: '@regression' }, async ({ page }) => {
      await new SauceLoginPage(page).login('standard_user', 'secret_sauce');
      const inventory = new InventoryPage(page);
      await inventory.addBackpack.click();
      await inventory.cartLink.click();

      const cart = new CartPage(page);
      await expect(cart.items).toHaveCount(1);
      await cart.checkoutButton.click();

      const checkout = new CheckoutPage(page);
      await checkout.fillDetails(b.first, b.last, b.zip);
      await checkout.finishButton.click();
      await expect(checkout.confirmation).toHaveText('Thank you for your order!');
    });
  }
});