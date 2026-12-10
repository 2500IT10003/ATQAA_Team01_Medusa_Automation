import { test, expect } from '../fixtures/cart.fixture_yukhine';

test.describe('Storefront Cart Management & Hybrid API Seeding', () => {
  test('Positive Quantity Update: updates quantity from 1 to 2 and refreshes header badge and subtotal', async ({
    seededCartPage,
  }) => {
    const initialSubtotal = await seededCartPage.getSubtotalText();
    const row = seededCartPage.getItemRow(0);

    await row.setQuantity(2);
    await seededCartPage.waitForCartCount(2);

    await expect(seededCartPage.header.navCartLink).toContainText('(2)');
    await expect
      .poll(async () => seededCartPage.getSubtotalText())
      .not.toBe(initialSubtotal);
  });

  test('Positive Remove Item: deletes item and shows empty-cart state with Cart (0)', async ({
    seededCartPage,
  }) => {
    const row = seededCartPage.getItemRow(0);
    await row.removeItem();
    await seededCartPage.waitForCartCount(0);

    await expect(seededCartPage.emptyCartMessageLocator).toBeVisible();
    await expect(seededCartPage.header.navCartLink).toContainText('(0)');
  });

  test('Positive Checkout Handoff: navigates to /vn/checkout?step=address', async ({
    seededCartPage,
    page,
  }) => {
    await seededCartPage.proceedToCheckout();
    await expect(page).toHaveURL(/\/vn\/checkout\?step=address/);
  });
});