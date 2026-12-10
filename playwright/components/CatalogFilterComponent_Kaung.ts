
import { Page, Locator } from '@playwright/test';

export class CatalogFilterComponent_Kaung {

    readonly page: Page;

    readonly latestArrivals: Locator;
    readonly priceLowToHigh: Locator;
    readonly priceHighToLow: Locator;

    constructor(page: Page) {

        this.page = page;

        this.latestArrivals = page.getByText(
            'Latest Arrivals', { exact: true }
        );

        this.priceLowToHigh = page.getByText(
            'Price: Low -> High', { exact: true }
        );

        this.priceHighToLow = page.getByText(
            'Price: High -> Low', { exact: true }
        );
    }

    // Find a category link dynamically
    getCategoryLink(categoryName: string): Locator {

        return this.page.getByRole('link', {
            name: categoryName,
            exact: true
        });
    }

    // Select a category
    async selectCategory(categoryName: string): Promise<void> {

        const categoryLink = this.getCategoryLink(categoryName);

        await categoryLink.waitFor({ state: 'visible' });
        await categoryLink.click();
    }

    // Sort by latest arrivals
    async sortByLatestArrivals(): Promise<void> {

        await this.latestArrivals.click();
    }

    // Sort from lowest to highest price
    async sortByPriceLowToHigh(): Promise<void> {

        await this.priceLowToHigh.click();
    }

    // Sort from highest to lowest price
    async sortByPriceHighToLow(): Promise<void> {

        await this.priceHighToLow.click();
    }
}
