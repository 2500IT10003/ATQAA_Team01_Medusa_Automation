import { Locator, Page } from '@playwright/test';

export class CartItemRowComponent {
  readonly page: Page;
  readonly root: Locator;
  readonly titleLocator: Locator;
  readonly unitPriceLocator: Locator;
  readonly quantitySelect: Locator;
  readonly removeButton: Locator;

  constructor(page: Page, root: Locator) {
    this.page = page;
    this.root = root;

    this.titleLocator = root.locator('td').nth(1).locator('p').first();
    this.unitPriceLocator = root.locator('td').nth(3);
    this.quantitySelect = root.getByRole('combobox').or(root.locator('select')).first();
    this.removeButton = root.getByRole('button').first();
  }

  async getTitle(): Promise<string> {
    return (await this.titleLocator.innerText()).trim();
  }

  async getUnitPriceText(): Promise<string> {
    return (await this.unitPriceLocator.innerText()).trim();
  }

  async getQuantity(): Promise<number> {
    return Number((await this.quantitySelect.inputValue()).trim());
  }

  async setQuantity(quantity: number): Promise<void> {
    await this.quantitySelect.selectOption(String(quantity));
  }

  async removeItem(): Promise<void> {
    await this.removeButton.click();
  }
}