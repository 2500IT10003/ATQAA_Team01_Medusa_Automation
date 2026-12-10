import { test as base } from '@playwright/test';
import { AccountPage } from '../pages/AccountPage_khinthuzaraung';

type AccountFixtures = {
  accountPage: AccountPage;
  customerData: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
  };
};

export const test = base.extend<AccountFixtures>({
  accountPage: async ({ page }, use) => {
    const accountPage = new AccountPage(page);
    await use(accountPage);
  },

  customerData: async ({}, use) => {
    const uniqueSuffix = `${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    await use({
      firstName: 'Khin',
      lastName: 'Aung',
      email: `khin.e2e.${uniqueSuffix}@example.com`,
      phone: '0901234567',
      password: 'Password123!',
    });
  },
});

export { expect } from '@playwright/test';