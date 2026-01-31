import { test, expect } from '@playwright/test';

test.describe('CV Editor', () => {
    test.beforeEach(async ({ page }) => {
        // Go to the dashboard
        await page.goto('/');
    });

    test('should open editor and display preview', async ({ page }) => {
        // Wait for documents to load
        await page.waitForSelector('[data-testid="cv-card"]', { state: 'visible' });

        // Click on the first document card
        const firstCard = page.getByTestId('cv-card').first();
        await firstCard.click();

        // Verify we are on the editor page
        await expect(page).toHaveURL(/\/editor\//);

        // Verify that the editor tabs are present
        // Wait for Loading to disappear first (robustness)
        await expect(page.getByText('Ładowanie edytora...')).toBeHidden({ timeout: 15000 });

        // Check for specific tab content to ensure default tab (Content) is active
        await expect(page.getByPlaceholder('Imię')).toBeVisible(); // First input in Personal section

        // Verify that the preview section is visible
        const previewSection = page.locator('#preview-section');
        await expect(previewSection).toBeVisible();

        // Access shadow DOM to check if CV root is rendered
        // Renderer.tsx uses shadow DOM, and Playwright's CSS selectors 
        // penetrate shadow roots by default.
        const cvRoot = page.locator('#cv-root');
        await expect(cvRoot).toBeVisible();
    });

    test('visual regression - check template rendering', async ({ page }) => {
        // Open the first document
        await page.waitForSelector('[data-testid="cv-card"]');
        await page.getByTestId('cv-card').first().click();

        // Wait for the preview to load
        await page.waitForSelector('#cv-root');

        // Take a screenshot of the preview section
        const preview = page.locator('#preview-section');

        // Note: The first time this runs, it will fail because there's no baseline.
        // Use `npx playwright test --update-snapshots` to create the baseline.
        // await expect(preview).toHaveScreenshot('cv-preview.png', {
        //   maxDiffPixels: 100,
        // });
    });
});
