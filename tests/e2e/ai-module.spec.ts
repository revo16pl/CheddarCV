import { test, expect } from '@playwright/test';

test.describe('AI Assistant Module', () => {
    test.beforeEach(async ({ page }) => {
        // Go to dashboard
        await page.goto('http://localhost:5173');
        // Create new document to ensure clean state
        await page.click('text=Utwórz CV');
        await page.waitForURL(/\/editor\/.*/);
        // Wait for loading to finish
        // Check for error state first
        await expect(page.getByText('Nie udało się załadować dokumentu.')).toBeHidden();

        // Wait for Loading to disappear
        await expect(page.getByText('Ładowanie edytora...')).toBeHidden({ timeout: 15000 });

        // Wait for Tab Trigger (using text as robust selector)
        await expect(page.getByText('Treść')).toBeVisible();

        // Navigate to AI Tab
        await page.getByText('Asystent AI').click();

        // Wait for animation to finish (duration-500 in AiAssistant.tsx)
        await page.waitForTimeout(1000);
    });

    test('UI Elements Presence', async ({ page }) => {
        await expect(page.getByText('Asystent AI')).toBeVisible();
        await expect(page.locator('textarea[placeholder^="Wklej tutaj"]')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Uruchom Asystenta AI' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Uruchom Asystenta AI' })).toBeDisabled();
    });

    test('Data Safeguard (PII Stripping)', async ({ page }) => {
        // 1. Fill PII data in Content tab
        await page.getByText('Treść').click();

        // Fill Email (PII)
        await page.getByPlaceholder('Email').fill('sensitive@secret.com');
        // Fill Job Title (Allowed Context)
        await page.getByPlaceholder('Tytuł zawodowy').fill('Frontend Developer');

        // Go back to AI tab
        await page.getByText('Asystent AI').click();
        await page.locator('textarea[placeholder^="Wklej tutaj"]').fill('We are looking for a React Developer');

        // 2. Intercept Request
        const requestPromise = page.waitForRequest(request =>
            request.url().includes('/api/ai/generate') && request.method() === 'POST'
        );

        // Mock Response to avoid real API call
        await page.route('**/api/ai/generate', async route => {
            await route.fulfill({ json: { updatedCvData: {}, bullshit: [] } });
        });

        // 3. Trigger
        await page.getByRole('button', { name: 'Uruchom Asystenta AI' }).click();

        const request = await requestPromise;
        const postData = request.postDataJSON();

        // 4. Assertions
        // PII should be absent
        expect(JSON.stringify(postData)).not.toContain('sensitive@secret.com');
        // Allowed context should be present
        expect(postData.cvContext.jobTitle).toBe('Frontend Developer');
    });

    test('Successful Generation and Apply', async ({ page }) => {
        // Mock successful response
        await page.route('**/api/ai/generate', async route => {
            await route.fulfill({
                json: {
                    updatedCvData: {
                        summary: { format: 'html', value: 'AI Generated Summary' },
                        experience: [
                            {
                                jobTitle: 'AI Engineer',
                                employer: 'OpenAI',
                                startDate: '01/2024',
                                isCurrent: true,
                                description: { format: 'html', value: 'Built AGI' }
                            }
                        ]
                    },
                    bullshit: [
                        { message: 'Too generic.' }
                    ]
                }
            });
        });

        await page.locator('textarea[placeholder^="Wklej tutaj"]').fill('Job Offer');
        await page.getByRole('button', { name: 'Uruchom Asystenta AI' }).click();

        // Verify Results UI
        await expect(page.getByText('Gotowe!')).toBeVisible();
        await expect(page.getByText('Too generic.')).toBeVisible(); // Bullshit report

        // Apply
        await page.getByRole('button', { name: 'Zastosuj Zmiany' }).click();

        // Verify Application (Check Content Tab)
        await page.getByText('Treść').click();

        // Use getByText for RichTextEditor content often requires checking the editable div or similar
        // Or check if the value prop passed to it was updated.
        // For standard inputs:
        // Wait for tab switch
        await expect(page.getByText('Podsumowanie')).toBeVisible();

        // Since RichTextEditor might be complex to query by text directly if it's contenteditable, 
        // we can check if the underlying React state updated, or if the text appears in the editor.
        // Assuming RichTextEditor renders the text:
        await expect(page.getByText('AI Generated Summary')).toBeVisible();
        // Check if input has the value
        // We target the first experience item's job title input
        const jobTitleInput = page.locator('input[name="experience.0.jobTitle"]');
        await expect(jobTitleInput).toBeVisible();
        await expect(jobTitleInput).toHaveValue('AI Engineer');

        // Verify Save button is enabled (Dirty state)
        await expect(page.getByRole('button', { name: 'Zapisz' })).toBeEnabled();
    });
});
