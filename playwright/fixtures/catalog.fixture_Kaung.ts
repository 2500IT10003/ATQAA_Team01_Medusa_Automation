
import { test as base } from '@playwright/test';

import { StoreCatalogPage_Kaung }
    from '../pages/StoreCatalogPage_Kaung';

// Define category metadata
type Category = {
    id: string;
    name: string;
    handle: string;
    parent_category_id: string | null;
    category_children?: Category[];
};

// Define product metadata
type Product = {
    id: string;
    title: string;
    handle: string;
    categories?: Category[];
};

// Define shared catalog metadata
type CatalogMeta = {
    categories: Category[];
    products: Product[];
};

// Test-scoped fixtures
type TestFixtures = {
    storeCatalogPage: StoreCatalogPage_Kaung;
};

// Worker-scoped fixtures
type WorkerFixtures = {
    catalogMeta: CatalogMeta;
};

export const test = base.extend<
    TestFixtures,
    WorkerFixtures
>({

    // Worker-scoped fixture
    catalogMeta: [
        async ({ playwright }, use) => {

            const backendUrl =
                process.env.MEDUSA_BACKEND_URL;

            const publishableKey =
                process.env.MEDUSA_PUBLISHABLE_KEY;

            if (!backendUrl || !publishableKey) {
                throw new Error(
                    'Missing Medusa environment variables'
                );
            }

            const api = await playwright.request.newContext({
                baseURL: backendUrl.replace(/\/+$/, ''),
                extraHTTPHeaders: {
                    'x-publishable-api-key': publishableKey
                },
                timeout: 60000
            });

            try {

                // Fetch product categories
                const categoryResponse = await api.get(
                    '/store/product-categories',
                    {
                        params: {
                            limit: 100
                        }
                    }
                );

                if (!categoryResponse.ok()) {
                    throw new Error(
                        `Category API failed: ${categoryResponse.status()}`
                    );
                }

                const categoryData =
                    await categoryResponse.json();

                // Fetch products and category relationships
                const productResponse = await api.get(
                    '/store/products',
                    {
                        params: {
                            fields: 'id,title,handle,*categories',
                            limit: 100
                        }
                    }
                );

                if (!productResponse.ok()) {
                    throw new Error(
                        `Product API failed: ${productResponse.status()}`
                    );
                }

                const productData =
                    await productResponse.json();

                const catalogMeta: CatalogMeta = {
                    categories: categoryData.product_categories,
                    products: productData.products
                };

                console.log(
                    `Loaded ${catalogMeta.categories.length} categories`
                );

                console.log(
                    `Loaded ${catalogMeta.products.length} products`
                );

                // Share metadata with tests
                await use(catalogMeta);

            } finally {

                // Clean up API request context
                await api.dispose();

            }
        },

        {
            scope: 'worker',
            timeout: 120000
        }
    ],

    // Test-scoped fixture
    storeCatalogPage: async ({ page }, use) => {

        const storeCatalogPage =
            new StoreCatalogPage_Kaung(page);

        await use(storeCatalogPage);
    }
});

export { expect } from '@playwright/test';
