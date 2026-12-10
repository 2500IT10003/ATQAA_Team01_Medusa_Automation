import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class AccountPage extends BasePage {
  readonly accountLink: Locator;
  readonly registerToggleButton: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly passwordInput: Locator;
  readonly submitAuthButton: Locator;
  readonly accountHeading: Locator;
  readonly logOutButton: Locator;

  readonly profileNavLink: Locator;
  readonly addressesNavLink: Locator;
  readonly addAddressButton: Locator;
  readonly addressFirstNameInput: Locator;
  readonly addressLastNameInput: Locator;
  readonly addressLine1Input: Locator;
  readonly cityInput: Locator;
  readonly postalCodeInput: Locator;
  readonly countrySelect: Locator;
  readonly saveAddressButton: Locator;

  constructor(page: Page) {
    super(page);

    this.accountLink = page.getByRole('link', { name: /account/i }).first();
    this.registerToggleButton = page.getByRole('button', { name: /join us|register|create account|sign up/i }).first();
    this.firstNameInput = page.locator('input[name="first_name"]');
    this.lastNameInput = page.locator('input[name="last_name"]');
    this.emailInput = page.locator('input[name="email"]');
    this.phoneInput = page.locator('input[name="phone"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.submitAuthButton = page.locator('button[type="submit"]').first();
    this.accountHeading = page.getByRole('heading', { name: /hello|overview|account|welcome/i }).locator('visible=true').first();
    this.logOutButton = page.getByRole('button', { name: /log out|sign out/i }).locator('visible=true').first();

    this.profileNavLink = page.getByRole('link', { name: /profile/i }).locator('visible=true').first();
    this.addressesNavLink = page.getByRole('link', { name: /addresses/i }).locator('visible=true').first();
    this.addAddressButton = page.getByRole('button', { name: /new address|add address/i }).locator('visible=true').first();
    this.addressFirstNameInput = page.locator('input[name="first_name"]').last();
    this.addressLastNameInput = page.locator('input[name="last_name"]').last();
    this.addressLine1Input = page.locator('input[name="address_1"]');
    this.cityInput = page.locator('input[name="city"]');
    this.postalCodeInput = page.locator('input[name="postal_code"]');
    this.countrySelect = page.locator('select[name="country_code"]');
    this.saveAddressButton = page.getByRole('button', { name: /save/i }).last();
  }

  async gotoAccount(): Promise<void> {
    await this.navigateTo('/vn/account');
    await this.waitForPageLoaded();
  }

  async registerCustomer(details: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    password: string;
  }): Promise<void> {
    if (await this.registerToggleButton.isVisible().catch(() => false)) {
      await this.clickElement(this.registerToggleButton);
    }
    await this.fillInput(this.firstNameInput, details.firstName);
    await this.fillInput(this.lastNameInput, details.lastName);
    await this.fillInput(this.emailInput, details.email);
    if (details.phone && (await this.phoneInput.isVisible().catch(() => false))) {
      await this.fillInput(this.phoneInput, details.phone);
    }
    await this.fillInput(this.passwordInput, details.password);
    await this.clickElement(this.submitAuthButton);
  }

  async loginCustomer(email: string, password: string): Promise<void> {
    await this.fillInput(this.emailInput, email);
    await this.fillInput(this.passwordInput, password);
    await this.clickElement(this.submitAuthButton);
  }

  async assertAuthenticated(expectedFirstName?: string): Promise<void> {
    await expect(this.accountHeading).toBeVisible({ timeout: 30 * 1000 });
    if (expectedFirstName) {
      await expect(
        this.page.getByText(new RegExp(`Hello\\s+${expectedFirstName}`, 'i')).locator('visible=true').first()
      ).toBeVisible({ timeout: 20 * 1000 });
    }
  }

  async addShippingAddress(address: {
    firstName: string;
    lastName: string;
    address1: string;
    city: string;
    postalCode: string;
    countryCode?: string;
  }): Promise<void> {
    await this.clickElement(this.addressesNavLink);
    await this.clickElement(this.addAddressButton);
    await this.fillInput(this.addressFirstNameInput, address.firstName);
    await this.fillInput(this.addressLastNameInput, address.lastName);
    await this.fillInput(this.addressLine1Input, address.address1);
    await this.fillInput(this.cityInput, address.city);
    await this.fillInput(this.postalCodeInput, address.postalCode);
    if (address.countryCode && (await this.countrySelect.isVisible().catch(() => false))) {
      await this.countrySelect.selectOption(address.countryCode);
    }
    await this.clickElement(this.saveAddressButton);
  }

  async logout(): Promise<void> {
    await this.clickElement(this.logOutButton);
    await expect(this.emailInput).toBeVisible({ timeout: 20 * 1000 });
  }
}
