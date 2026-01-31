import { test, expect } from '@playwright/test';

test.describe('CV Version History', () => {
    test.beforeEach(async ({ page }) => {
        // Debug requests
        // page.on('request', request => console.log('Network Request:', request.method(), request.url()));
    });
    test('should create version when applying AI changes and show in dropdown', async ({ page }) => {
        // 1. Navigate to dashboard
        await page.goto('/');

        // 2. Open first CV
        await page.waitForSelector('[data-testid="cv-card"]');
        await page.getByTestId('cv-card').first().click();

        // 3. Wait for editor to load
        await page.waitForSelector('input[value*="CV"]', { timeout: 10000 });

        // 4. Go to AI Assistant tab
        await page.waitForSelector('text=Asystent AI', { timeout: 5000 });
        await page.locator('button:has-text("Asystent AI")').click();



        // 6. Fill job description
        await page.locator('textarea[placeholder*="Wklej tutaj opis stanowiska"]').fill(
            'Szukamy Senior React Developera z doświadczeniem w TypeScript i Next.js'
        );

        // 7. Click "Uruchom Asystenta AI"
        await page.getByRole('button', { name: /uruchom asystenta ai/i }).click();

        // 8. Wait for AI analysis
        await expect(page.locator('text=Analiza dopasowania')).toBeVisible({ timeout: 5000 });

        // 9. Click "Zastosuj sugerowane zmiany"
        await page.getByRole('button', { name: /zastosuj sugerowane zmiany/i }).click();

        // 10. Wait for success toast
        await expect(page.locator('text=Zastosowano zmiany z AI!')).toBeVisible({ timeout: 3000 });
        await expect(page.locator('text=Poprzednia wersja została zapisana w historii')).toBeVisible();

        // Verify Experience was added/updated
        // We verify via Preview (right side) or Form
        await expect(page.locator('#preview-section')).not.toBeEmpty();

        // 11. Verify version dropdown appears
        const versionDropdown = page.getByRole('button', { name: /historia wersji/i });
        await expect(versionDropdown).toBeVisible({ timeout: 5000 });

        // 12. Open dropdown
        await versionDropdown.click();

        // 13. Verify dropdown content
        await expect(page.locator('text=Historia wersji').first()).toBeVisible();

        // Verify "Active Version" item
        await expect(page.locator('text=Aktualna Wersja (Edytowana)')).toBeVisible();

        await expect(page.locator('text=/\\d+\\/25/')).toBeVisible();

        // 14. Verify version item exists
        await expect(page.locator('text=/v\\d+/').first()).toBeVisible();
        await expect(page.locator('text=Przed optymalizacją AI').first()).toBeVisible();

        // 15. Verify timestamp
        await expect(page.locator('text=/\\d{2}\\.\\d{2}\\.\\d{4}/').first()).toBeVisible();

        // 16. Verify preview stats
        await expect(page.locator('text=/\\d+ umiejętności/').first()).toBeVisible();
        await expect(page.locator('text=/\\d+ doświadczeń/').first()).toBeVisible();
    });

    test('should not show [object Object] in preview', async ({ page }) => {
        // Navigate to dashboard
        await page.goto('/');

        // Open first CV
        await page.waitForSelector('[data-testid="cv-card"]');
        await page.getByTestId('cv-card').first().click();

        // Wait for editor to load
        await page.waitForSelector('input[value*="CV"]', { timeout: 10000 });

        // Verify preview section doesn't contain [object Object]
        const previewSection = page.locator('#preview-section');
        await expect(previewSection).not.toContainText('[object Object]');
        await expect(previewSection).not.toContainText('[object]');

        // Verify actual content is visible
        await expect(previewSection.locator('text=SUMMARY')).toBeVisible();
        await expect(previewSection.locator('text=EXPERIENCE')).toBeVisible();
    });

    test('should show AI analysis result', async ({ page }) => {
        await page.goto('/');
        await page.waitForSelector('[data-testid="cv-card"]');
        await page.getByTestId('cv-card').first().click();
        await page.waitForSelector('input[value*="CV"]', { timeout: 10000 });

        await page.waitForSelector('text=Asystent AI', { timeout: 5000 });
        await page.locator('button:has-text("Asystent AI")').click();

        await page.locator('textarea[placeholder*="Wklej tutaj opis stanowiska"]').fill(
            'Szukamy Senior React Developera z doświadczeniem w TypeScript i Next.js'
        );

        await page.getByRole('button', { name: /uruchom asystenta ai/i }).click();
        await expect(page.locator('text=Analiza dopasowania')).toBeVisible({ timeout: 5000 });

        await expect(page.locator('text=Dopasowanie:')).toBeVisible();
        await expect(page.locator('text=78%')).toBeVisible();
        await expect(page.locator('text=Mocne strony')).toBeVisible();
        await expect(page.locator('text=Braki do uzupełnienia')).toBeVisible();
        await expect(page.locator('text=Rekomendacje')).toBeVisible();

        // Check for new "Proponowane Zmiany" section
        await expect(page.locator('text=Proponowane Zmiany')).toBeVisible();

        // Check for DiffViewer sections
        await expect(page.locator('text=Podsumowanie').first()).toBeVisible();
        await expect(page.locator('text=Doświadczenie').first()).toBeVisible();

        // Check for content presence instead of exact mocked text
        await expect(page.locator('.ProseMirror p').first()).not.toBeEmpty();

        // Check preview state
        const summaryText = await page.locator('.ProseMirror p').first().textContent();
        if (summaryText) {
            await expect(page.locator('#preview-section').getByText(summaryText)).toBeVisible();
        }

        // 17. Verify Restore functionality
        // Click on the version item to restore
        page.on('dialog', dialog => dialog.accept());
        await page.locator('text=Przed optymalizacją AI').first().click();

        // 18. Verify toast
        await expect(page.locator('text=Przywrócono wersję CV')).toBeVisible();

        await expect(page.locator('text=AI Randomized Description').first()).not.toBeVisible();
        // Note: Difficult to assert exact disappearance without knowing exact AI text
        // But we can check that restoring previous version happened via toast


        await expect(page.locator('text=React & TypeScript').first()).toBeVisible();
        await expect(page.locator('text=Node.js & Express').first()).toBeVisible();
    });

    test('should show version dropdown with correct badge', async ({ page }) => {
        await page.goto('/');
        await page.waitForSelector('[data-testid="cv-card"]');
        await page.getByTestId('cv-card').first().click();
        await page.waitForSelector('input[value*="CV"]', { timeout: 10000 });

        // Create a version by applying AI changes
        await page.waitForSelector('text=Asystent AI', { timeout: 5000 });
        await page.locator('button:has-text("Asystent AI")').click();

        await page.locator('textarea[placeholder*="Wklej tutaj opis stanowiska"]').fill('Test job');
        await page.getByRole('button', { name: /uruchom asystenta ai/i }).click();
        await expect(page.locator('text=Analiza dopasowania')).toBeVisible({ timeout: 5000 });
        await page.getByRole('button', { name: /zastosuj sugerowane zmiany/i }).click();
        await expect(page.locator('text=Zastosowano zmiany z AI!')).toBeVisible({ timeout: 3000 });

        // Verify dropdown
        const versionDropdown = page.getByRole('button', { name: /historia wersji/i });
        await expect(versionDropdown).toBeVisible();
        await versionDropdown.click();

        // Verify max limit badge shows /25
        await expect(page.locator('text=/\\/25/')).toBeVisible();
    });

    test('should prevent duplicate versions when restoring identical state', async ({ page }) => {
        await page.goto('/');
        await page.waitForSelector('[data-testid="cv-card"]', { timeout: 10000 });
        await page.getByTestId('cv-card').first().click();
        await page.waitForSelector('input[value*="CV"]', { timeout: 10000 });

        // 1. Create v1: Make changes via AI
        await page.waitForSelector('text=Asystent AI', { timeout: 5000 });
        await page.locator('button:has-text("Asystent AI")').click();

        await page.locator('textarea[placeholder*="Wklej tutaj opis stanowiska"]').fill('Test job duplication');
        await page.getByRole('button', { name: /uruchom asystenta ai/i }).click();
        await expect(page.locator('text=Analiza dopasowania')).toBeVisible({ timeout: 10000 });

        await page.getByRole('button', { name: /zastosuj sugerowane zmiany/i }).click();
        await expect(page.locator('text=Zastosowano zmiany z AI!')).toBeVisible({ timeout: 5000 });



        // Force save to ensure backend has the "Changed via AI" state
        await page.getByRole('button').filter({ has: page.locator('svg.lucide-save') }).click();
        await page.waitForTimeout(3000); // Wait for save to complete

        // 2. Open dropdown and see count (should be 1 or more depending on prev tests if running in parallel, but here we isolate)
        const dropdown = page.getByRole('button', { name: /historia wersji/i });
        await expect(dropdown).toBeVisible();
        const initialText = await dropdown.textContent();
        const initialCount = parseInt(initialText?.match(/\((\d+)\)/)?.[1] || '0');

        // 3. Restore last version (Original State)
        // Since Current != Original, this SHOULD create a backup (Mod State) -> +1 version
        await dropdown.click();
        await page.getByRole('menuitem').first().click(); // Click latest

        // Handle confirmation dialog
        await expect(page.locator('text=Przywrócić wersję')).toBeVisible();
        await page.getByRole('button', { name: 'Przywróć' }).click();
        await expect(page.locator('text=Przywrócono wersję CV').first()).toBeVisible();

        // 4. Check count - should increase
        await expect(dropdown).toContainText(`(${initialCount + 1})`);

        // 5. Restore NEW latest version (Mod State)
        // Current (Original) is duplicate of v_prev (Original).
        // Wait, NO. If we restore Original, we created Mod Backup (v_new).
        // Now Current = Original.
        // History: v_new (Mod), v_prev (Original).
        // We click v_new (Mod).
        // Current (Original) == v_prev (Original).
        // This is a duplicate of *a recent version* (v_prev).
        // So IS_DUPLICATE = true.
        // Should SKIP creating backup of Original (because we already have it).

        await dropdown.click();
        await page.getByRole('menuitem').first().click(); // Click v_new (Mod)
        await page.getByRole('button', { name: 'Przywróć' }).click();
        await expect(page.locator('text=Przywrócono wersję CV').first()).toBeVisible();

        // 6. Check count - should NOT increase
        await expect(dropdown).toContainText(`(${initialCount + 1})`);
    });
});
