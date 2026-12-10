import { test as base, request, APIRequestContext } from '@playwright/test';
declare const process: { env: Record<string, string | undefined> };
import { CartExtendedPage } from '../pages/CartExtendedPage_yukhine';

const BACKEND_URL = (
  process.env.MEDUSA_BACKEND_URL || 'https://atqaa-medusa-store.onrender.com'
).replace(/\/$/, '');

const STOREFRONT_URL = (
  process.env.MEDUSA_STOREFRONT_URL || 'https://atqaa-medusa-storefront.vercel.app'
).replace(/\/$/, '');

const PUBLISHABLE_KEY = process.env.MEDUSA_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  throw new Error(
    'The MEDUSA_PUBLISHABLE_KEY environment variable is missing! Please check Codespaces/Actions Secrets.'
  );
}

export interface SeededCartItem {
  cartId: string;
  regionId: string;
  countryCode: string;
  productTitle: string;
  quantity: number;
}

interface CartWorkerContext {
  regionId: string;
  countryCode: string;
  variantId: string;
  productTitle: string;
}

type TestFixtures = {
  seededCartData: SeededCartItem;
  seededCartPage: CartExtendedPage;
};

type WorkerFixtures = {
  workerContext: CartWorkerContext;
};

async function createCartWithItem(
  apiRequest: APIRequestContext,
  cached: CartWorkerContext,
  quantity = 1
): Promise<SeededCartItem> {
  const headers = {
    'x-publishable-api-key': PUBLISHABLE_KEY!,
    'Content-Type': 'application/json',
  };

  const cartRes = await apiRequest.post(`${BACKEND_URL}/store/carts`, {
    headers,
    data: { region_id: cached.regionId },
  });
  if (!cartRes.ok()) {
    throw new Error(`Create cart failed (${cartRes.status()}): ${await cartRes.text()}`);
  }
  const { cart } = await cartRes.json();

  const lineItemRes = await apiRequest.post(`${BACKEND_URL}/store/carts/${cart.id}/line-items`, {
    headers,
    data: { variant_id: cached.variantId, quantity },
  });
  if (!lineItemRes.ok()) {
    throw new Error(`Add line-item failed (${lineItemRes.status()}): ${await lineItemRes.text()}`);
  }

  return {
    cartId: cart.id,
    regionId: cached.regionId,
    countryCode: cached.countryCode,
    productTitle: cached.productTitle,
    quantity,
  };
}

export const test = base.extend<TestFixtures, WorkerFixtures>({
  workerContext: [
    async ({}, use) => {
      const apiContext = await request.newContext({
        baseURL: BACKEND_URL,
        extraHTTPHeaders: {
          'x-publishable-api-key': PUBLISHABLE_KEY!,
          'Content-Type': 'application/json',
        },
      });

      try {
        const regionRes = await apiContext.get('/store/regions');
        if (!regionRes.ok()) {
          throw new Error(`Fetch regions failed (${regionRes.status()}): ${await regionRes.text()}`);
        }
        const { regions } = await regionRes.json();
        const region =
          regions.find((r: any) => r.countries?.some((c: any) => c.iso_2 === 'vn')) || regions[0];
        const countryCode =
          region.countries?.find((c: any) => c.iso_2 === 'vn')?.iso_2 ||
          region.countries?.[0]?.iso_2 ||
          'vn';
          const prodRes = await apiContext.get(
          `/store/products?region_id=${region.id}&fields=+variants.inventory_quantity,+variants.manage_inventory,+variants.allow_backorder`
        );
        if (!prodRes.ok()) {
          throw new Error(`Fetch products failed (${prodRes.status()}): ${await prodRes.text()}`);
        }
        const { products } = await prodRes.json();

        let variantId = '';
        let productTitle = '';

        for (const product of products || []) {
          const availableVariant = (product.variants || []).find(
            (v: any) =>
              !v.manage_inventory || v.allow_backorder || (v.inventory_quantity ?? 0) > 0
          );
          if (availableVariant) {
            variantId = availableVariant.id;
            productTitle = product.title;
            break;
          }
        }

        if (!variantId) {
          throw new Error('No product variants were found with sufficient inventory to run the test.');
        }

        await use({
          regionId: region.id,
          countryCode,
          variantId,
          productTitle,
        });
      } finally {
        await apiContext.dispose();
      }
    },
    { scope: 'worker' },
  ],

  seededCartData: async ({ request, workerContext }, use) => {
    const cart = await createCartWithItem(request, workerContext, 1);
    await use(cart);
  },

  seededCartPage: async ({ page, context, seededCartData }, use) => {
    await context.addCookies([
      {
        name: '_medusa_cart_id',
        value: seededCartData.cartId,
        url: STOREFRONT_URL,
      },
    ]);

    const cartPage = new CartExtendedPage(page);
    await cartPage.openCart();
    await cartPage.waitForCartCount(seededCartData.quantity);

    await use(cartPage);
  },
});

export { expect } from '@playwright/test';