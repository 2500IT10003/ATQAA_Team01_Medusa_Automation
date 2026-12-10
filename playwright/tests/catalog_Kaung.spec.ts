
import { test, expect }
    from '../fixtures/catalog.fixture_Kaung';

test.describe('Assignment 3 - Catalog Testing - Kaung', () => {

    // TC01: Positive Category Filter
    test('TC01 - Verify category filtering',
        async ({ storeCatalogPage, catalogMeta, page }) => {

        // Find a category containing at least one product
        const category = catalogMeta.categories.find(category =>
            catalogMeta.products.some(product =>
                product.categories?.some(
                    item => item.id === category.id
                )
            )
        );

        expect(
            category,
            'No category containing products was found'
        ).toBeDefined();

        if (!category) {
            throw new Error('No suitable category found');
        }

        // Retrieve expected product titles from API metadata
        const expectedTitles = catalogMeta.products
            .filter(product =>
                product.categories?.some(
                    item => item.id === category.id
                )
            )
            .map(product => product.title);

        console.log('Selected category:', category.name);
        console.log('Expected products:', expectedTitles);

        // Open the storefront catalog
        await storeCatalogPage.openCatalog();

        // Select category through the UI
        await storeCatalogPage.catalogFilter
            .selectCategory(category.name);

        // Verify category URL
        await expect(page).toHaveURL(
            new RegExp(`/vn/categories/${category.handle}/?(\\?|$)`)
        );

        // Wait for filtered products
        await expect(
            storeCatalogPage.productCards.first()
        ).toBeVisible();

        // Verify displayed product titles against API metadata
        await expect.poll(async () => {

            const actualTitles =
                await storeCatalogPage.getProductTitles();

            return actualTitles.length > 0 &&
                actualTitles.every(title =>
                    expectedTitles.includes(title)
                );

        }).toBe(true);

        console.log(
            'Displayed products:',
            await storeCatalogPage.getProductTitles()
        );
    });


    // TC02: Positive Price Sorting
    test('TC02 - Verify price sorting low to high',
        async ({ storeCatalogPage, page }) => {

        // Open storefront catalog
        await storeCatalogPage.openCatalog();

        // Select ascending price sorting
        await storeCatalogPage.catalogFilter
            .sortByPriceLowToHigh();

        // Verify sorting URL
        await expect(page).toHaveURL(
            /[?&]sortBy=price_asc(?:&|$)/
        );

        await expect(
            storeCatalogPage.productCards.first()
        ).toBeVisible();

        // Verify prices after the product grid updates
        await expect.poll(async () => {

            const prices =
                await storeCatalogPage.getProductPrices();

            if (prices.length < 2) {
                return false;
            }

            const sortedPrices =
                [...prices].sort((a, b) => a - b);

            return prices.every(
                (price, index) =>
                    price === sortedPrices[index]
            );

        }).toBe(true);

        const prices =
            await storeCatalogPage.getProductPrices();

        console.log('Displayed prices:', prices);

        expect(prices.length).toBeGreaterThan(1);

        expect(prices).toEqual(
            [...prices].sort((a, b) => a - b)
        );
    });


    // TC03: Negative Invalid Product Route
    test('TC03 - Verify invalid product route',
        async ({ storeCatalogPage, page }) => {

        const invalidHandle =
            `non-existent-product-${Date.now()}`;

        // Navigate to a nonexistent product
        await storeCatalogPage.openInvalidProduct(
            invalidHandle
        );

        // Verify the requested URL
        await expect(page).toHaveURL(
            new RegExp(`/vn/products/${invalidHandle}`)
        );

        // Verify that an outcome has rendered
        await expect(
            storeCatalogPage.notFoundMessage
                .or(storeCatalogPage.applicationError)
                .first()
        ).toBeVisible();

        // Verify that the application does not crash
        await expect(
            storeCatalogPage.applicationError,
            'Application defect: Invalid product route causes a server-side exception'
        ).toBeHidden();

        // Verify graceful error handling
        await expect(
            storeCatalogPage.notFoundMessage,
            'Expected a graceful 404 or Not Found page'
        ).toBeVisible();
    });

});
