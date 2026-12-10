
import { Page, Locator } from '@playwright/test';
import { ProductPage } from './ProductPage';
import { CatalogFilterComponent_Kaung }
    from '../components/CatalogFilterComponent_Kaung';

export class StoreCatalogPage_Kaung extends ProductPage {

    readonly catalogFilter: CatalogFilterComponent_Kaung;
    readonly productCards: Locator;
    readonly productNames: Locator;
    readonly productPrices: Locator;
    readonly notFoundMessage: Locator;

    // NEW: Application error locator
    readonly applicationError: Locator;

    constructor(page: Page) {

        super(page);

        // Component composition
        this.catalogFilter =
            new CatalogFilterComponent_Kaung(page);

        // Catalog locators
        this.productCards =
            page.getByTestId('product-wrapper');

        this.productNames =
            this.productCards.getByTestId('product-title');

        this.productPrices =
            this.productCards.getByTestId('price');

        // Expected not-found message
        this.notFoundMessage = page.getByText(
            /not found|404|does not exist/i
        ).first();

        // NEW: Detect server-side application errors
        this.applicationError = page.getByRole('heading', {
            name: /application error.*server-side exception/i
        });
    }

    // Extract visible product titles
    async getProductTitles(): Promise<string[]> {

        await this.productCards.first().waitFor({
            state: 'visible'
        });

        return (await this.productNames
            .filter({ visible: true })
            .allTextContents())
            .map(title => title.trim());
    }

    // Extract and convert visible VND prices
    async getProductPrices(): Promise<number[]> {

        await this.productCards.first().waitFor({
            state: 'visible'
        });

        const priceTexts = await this.productPrices
            .filter({ visible: true })
            .allTextContents();

        return priceTexts
            .filter(text => /\d/.test(text))
            .map(text => Number(
                text.replace(/[^\d]/g, '')
            ));
    }

    // Navigate to an invalid product route
    async openInvalidProduct(handle: string): Promise<void> {

        await this.navigateTo(
            `/vn/products/${handle}`
        );
    }
}
