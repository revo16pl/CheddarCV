import { test, expect } from '@playwright/test';

test.describe('CV Templates Data Visibility', () => {

    test('all templates should display all CV sections', async ({ page }) => {
        // 1. Go to dashboard and open first CV
        await page.goto('/');
        await page.waitForSelector('[data-testid="cv-card"]');
        await page.getByTestId('cv-card').first().click();

        // 2. Prepare comprehensive test data (Sentinels)
        const sentinels = {
            firstName: 'SENTINEL_FIRSTNAME',
            lastName: 'SENTINEL_LASTNAME',
            jobTitle: 'SENTINEL_JOBTITLE',
            email: 'sentinel@example.com',
            phone: '123456789',
            location: 'SENTINEL_LOCATION',
            summary: 'SENTINEL_SUMMARY_CONTENT',
            experience: 'SENTINEL_EXPERIENCE_COMPANY',
            education: 'SENTINEL_EDUCATION_SCHOOL',
            project: 'SENTINEL_PROJECT_NAME',
            skill: 'SENTINEL_SKILL_NAME',
            language: 'SENTINEL_LANGUAGE_NAME',
            // certification: 'SENTINEL_CERT_NAME', // TODO: Not yet implemented
            interests: 'SENTINEL_INTERESTS_CONTENT',
            gdpr: 'SENTINEL_GDPR_CONTENT'
        };

        // 3. Fill the form (minimally to ensure data presence)
        // We'll focus on the first items in arrays
        await page.fill('input[name="personal.firstName"]', sentinels.firstName);
        await page.fill('input[name="personal.lastName"]', sentinels.lastName);
        await page.fill('input[name="personal.jobTitle"]', sentinels.jobTitle);
        await page.fill('input[name="personal.email"]', sentinels.email);
        await page.fill('input[name="personal.phone"]', sentinels.phone);
        await page.fill('input[name="personal.location"]', sentinels.location);

        // Summary (Rich Text - Tiptap)
        const summaryEditor = page.locator('.ProseMirror').first();
        await summaryEditor.fill(sentinels.summary);

        // Interests (Textarea)
        await page.fill('textarea[placeholder*="Alpinizm"]', sentinels.interests);

        // GDPR (Textarea)
        await page.fill('textarea[placeholder*="Wyrażam zgodę"]', sentinels.gdpr);

        // Ensure at least one item exists in lists and has sentinel
        // Experience
        if (await page.locator('input[placeholder*="Pracodawca"]').count() === 0) {
            await page.getByText('Dodaj').first().click(); // Experience "Dodaj"
        }
        await page.fill('input[placeholder*="Pracodawca"]', sentinels.experience);

        // Education
        if (await page.locator('input[placeholder*="Szkoła"]').count() === 0) {
            await page.locator('section:has-text("Wykształcenie") >> text=Dodaj').click();
        }
        await page.fill('input[placeholder*="Szkoła"]', sentinels.education);

        // Skills
        if (await page.locator('input[placeholder*="React"]').count() === 0) {
            await page.locator('section:has-text("Umiejętności") >> text=Dodaj').click();
        }
        await page.fill('input[placeholder*="React"]', sentinels.skill);

        // Languages
        if (await page.locator('input[placeholder*="Język"]').count() === 0) {
            await page.locator('section:has-text("Języki") >> text=Dodaj').click();
        }
        await page.fill('input[placeholder*="Język"]', sentinels.language);

        // Projects
        if (await page.locator('input[placeholder*="Nazwa Projektu"]').count() === 0) {
            await page.locator('section:has-text("Projekty") >> text=Dodaj').click();
        }
        await page.fill('input[placeholder*="Nazwa Projektu"]', sentinels.project);

        // Certifications - TODO: Not yet implemented in Editor
        // if (await page.locator('input[placeholder*="Nazwa certyfikatu"]').count() === 0) {
        //     await page.locator('section:has-text("Certyfikaty") >> text=Dodaj').click();
        // }
        // await page.fill('input[placeholder*="Nazwa certyfikatu"]', sentinels.certification);

        // 4. Iterate through all templates and verify
        // Switch to Template Tab first
        await page.getByText('Szablon').click();
        await page.waitForSelector('[data-testid="template-option"]');

        const templateOptions = await page.getByTestId('template-option').all();

        for (let i = 0; i < templateOptions.length; i++) {
            // Need to re-query elements to avoid stale handles across re-renders
            const options = await page.getByTestId('template-option').all();
            const option = options[i];

            const templateName = await option.getAttribute('data-template-name');
            console.log(`Testing template: ${templateName}`);

            // Skip placeholder templates that haven't been properly configured
            if (templateName === 'Nowy Szablon') {
                console.log(`⏭️  Skipping placeholder template: ${templateName}`);
                continue;
            }

            // Click template
            await option.click();

            // Wait for preview to update
            await page.waitForTimeout(1000); // Debounce for render
            const cvRoot = page.locator('#cv-root');

            // Verify all sentinels are present in the preview
            for (const [key, value] of Object.entries(sentinels)) {
                const isVisible = await cvRoot.getByText(value).isVisible();
                if (!isVisible) {
                    console.error(`❌ Template "${templateName}" is missing field: ${key} (expected "${value}")`);
                }
                expect(cvRoot.getByText(value), `Field ${key} should be visible in ${templateName}`).toBeVisible();
            }

            console.log(`✅ Template "${templateName}" passed data visibility check.`);

            // No need to re-open modal, we are already in the tab
        }
    });
});
