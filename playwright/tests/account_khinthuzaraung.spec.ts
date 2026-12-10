import { test, expect } from '../fixtures/account.fixture_khinthuzaraung';

test.describe('Customer Account & Address Book E2E Suite (khinthuzaraung)', () => {
  test.describe.configure({ mode: 'serial' });

  test('TC-ACC-01: Register a new storefront customer account and verify dashboard access', async ({
    accountPage,
    customerData,
  }) => {
    await accountPage.gotoAccount();
    await accountPage.registerCustomer(customerData);
    await accountPage.assertAuthenticated(customerData.firstName);
  });

  test('TC-ACC-02: Invalid customer login credentials display error and block dashboard', async ({
    accountPage,
    customerData,
  }) => {
    await accountPage.gotoAccount();
    await accountPage.loginCustomer(customerData.email, 'WrongPassword999!');
    await expect(accountPage.emailInput).toBeVisible();
    await expect(accountPage.logOutButton).not.toBeVisible();
  });

  test('TC-ACC-03: Customer registers, adds a shipping address, logs out, and logs back in', async ({
    accountPage,
    customerData,
  }) => {
    await accountPage.gotoAccount();
    await accountPage.registerCustomer(customerData);
    await accountPage.assertAuthenticated(customerData.firstName);

    await accountPage.addShippingAddress({
      firstName: customerData.firstName,
      lastName: customerData.lastName,
      address1: '69/68 Dang Thuy Tram, Binh Thanh',
      city: 'Ho Chi Minh City',
      postalCode: '700000',
      countryCode: 'vn',
    });

    await expect(
      accountPage.page.getByText(/69\/68 Dang Thuy Tram/i).first()
    ).toBeVisible({ timeout: 20 * 1000 });

    await accountPage.logout();
    await accountPage.loginCustomer(customerData.email, customerData.password);
    await accountPage.assertAuthenticated(customerData.firstName);
  });
});