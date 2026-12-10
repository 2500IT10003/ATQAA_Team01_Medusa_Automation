import { Locator, Page } from '@playwright/test';
import { CartPage } from './CartPage';
import { HeaderComponent } from '../components/HeaderComponent';
import { CartItemRowComponent } from '../components/CartItemRowComponent_yukhine';

export class CartExtendedPage extends CartPage {
  readonly header: HeaderComponent;
  readonly lineItemRows: Locator;
  readonly subtotalLocator: Locator;
  readonly totalLocator: Locator;
  readonly emptyCartMessageLocator: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.lineItemRows = page.locator('table tbody tr');
    this.subtotalLocator = page
      .getByText('Subtotal (excl. shipping and taxes)')
      .locator('xpath=following-sibling::*[1]');
    this.totalLocator = page
      .getByText('Total', { exact: true })
      .locator('xpath=following-sibling::*[1]');
    this.emptyCartMessageLocator = page
      .getByText(/you don't have anything in your cart|cart is empty|empty cart/i)
      .first();
  }

  getItemRow(index = 0): CartItemRowComponent {
    return new CartItemRowComponent(this.page, this.lineItemRows.nth(index));
  }

  async getSubtotalText(): Promise<string> {
    return (await this.subtotalLocator.innerText()).trim();
  }

  async getTotalText(): Promise<string> {
    return (await this.totalLocator.innerText()).trim();
  }

  async waitForCartCount(expectedCount: number, timeout = 15000): Promise<void> {
    await this.header.waitForCartCount(expectedCount, timeout);
  }
}