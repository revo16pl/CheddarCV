import { test, expect } from '@playwright/test';

test.describe('CV Templates Visual Regression', () => {

    test('capture baseline snapshots for all templates', async ({ page }) => {
        // 1. Go to dashboard and open first CV
        await page.goto('/');
        await page.waitForSelector('[data-testid="cv-card"]');
        await page.getByTestId('cv-card').first().click();

        // 2. Wait for editor to load
        await page.waitForSelector('#preview-section');
        await page.waitForSelector('#cv-root');

        // 3. Fill with consistent test data for visual consistency
        const testData = {
            firstName: 'Jan',
            lastName: 'Kowalski',
            jobTitle: 'Senior Full-Stack Developer',
            email: 'jan.kowalski@example.com',
            phone: '+48 123 456 789',
            location: 'Warszawa, Polska',
            summary: 'Doświadczony programista z 8-letnim stażem w tworzeniu aplikacji webowych.',
            experience: {
                jobTitle: 'Senior Developer',
                employer: 'Tech Solutions Sp. z o.o.',
                startDate: '01/2020',
                endDate: '12/2023',
                description: 'Projektowanie i implementacja skalowalnych aplikacji webowych.'
            },
            education: {
                school: 'Politechnika Warszawska',
                degree: 'Informatyka, Magister',
                startDate: '10/2012',
                endDate: '06/2017'
            },
            skill: 'React.js',
            skillLevel: 'Zaawansowany',
            language: 'Angielski',
            languageLevel: 'C1',
            project: 'System CRM',
            projectRole: 'Lead Developer',
            certification: 'AWS Certified Solutions Architect',
            certIssuer: 'Amazon Web Services',
            certDate: '2023',
            interests: 'Fotografia krajobrazowa, wspinaczka górska, nowe technologie.',
            gdpr: 'Wyrażam zgodę na przetwarzanie moich danych osobowych dla potrzeb niezbędnych do realizacji procesu rekrutacji.'
        };

        // Fill personal data
        await page.fill('input[name="personal.firstName"]', testData.firstName);
        await page.fill('input[name="personal.lastName"]', testData.lastName);
        await page.fill('input[name="personal.jobTitle"]', testData.jobTitle);
        await page.fill('input[name="personal.email"]', testData.email);
        await page.fill('input[name="personal.phone"]', testData.phone);
        await page.fill('input[name="personal.location"]', testData.location);

        // Fill summary
        const summaryEditor = page.locator('.ProseMirror').first();
        await summaryEditor.fill(testData.summary);

        // Fill interests and GDPR
        await page.fill('textarea[placeholder*="Alpinizm"]', testData.interests);
        await page.fill('textarea[placeholder*="Wyrażam zgodę"]', testData.gdpr);

        // Ensure one experience entry exists
        const experienceCount = await page.locator('input[placeholder*="Pracodawca"]').count();
        if (experienceCount === 0) {
            await page.getByText('Dodaj').first().click();
        }
        await page.fill('input[placeholder*="Stanowisko"]', testData.experience.jobTitle);
        await page.fill('input[placeholder*="Pracodawca"]', testData.experience.employer);

        // Fill experience dates
        const expStartDate = page.locator('input[placeholder*="Od (MM/YYYY)"]').first();
        await expStartDate.fill(testData.experience.startDate);
        const expEndDate = page.locator('input[placeholder*="Do (MM/YYYY)"]').first();
        await expEndDate.fill(testData.experience.endDate);

        // Fill experience description (Rich Text)
        const expDescription = page.locator('.ProseMirror').nth(1);
        await expDescription.fill(testData.experience.description);

        // Education
        const educationCount = await page.locator('input[placeholder*="Szkoła"]').count();
        if (educationCount === 0) {
            await page.locator('section:has-text("Wykształcenie") >> text=Dodaj').click();
        }
        await page.fill('input[placeholder*="Szkoła"]', testData.education.school);
        await page.fill('input[placeholder*="Kierunek"]', testData.education.degree);

        // Skills (Note: Skills don't have a level field in current implementation)
        const skillsCount = await page.locator('input[placeholder*="React"]').count();
        if (skillsCount === 0) {
            await page.locator('section:has-text("Umiejętności") >> text=Dodaj').click();
        }
        await page.fill('input[placeholder*="React"]', testData.skill);

        // Languages
        const languagesCount = await page.locator('input[placeholder*="Język"]').count();
        if (languagesCount === 0) {
            await page.locator('section:has-text("Języki") >> text=Dodaj').click();
        }
        await page.fill('input[placeholder*="Język"]', testData.language);
        await page.fill('input[placeholder="Poziom"]', testData.languageLevel);

        // Projects
        const projectsCount = await page.locator('input[placeholder*="Nazwa Projektu"]').count();
        if (projectsCount === 0) {
            await page.locator('section:has-text("Projekty") >> text=Dodaj').click();
        }
        await page.fill('input[placeholder*="Nazwa Projektu"]', testData.project);
        await page.fill('input[placeholder*="Rola"]', testData.projectRole);

        // Certifications - TODO: Not yet implemented in Editor
        // const certificationsCount = await page.locator('input[placeholder*="Nazwa certyfikatu"]').count();
        // if (certificationsCount === 0) {
        //     await page.locator('section:has-text("Certyfikaty") >> text=Dodaj').click();
        // }
        // await page.fill('input[placeholder*="Nazwa certyfikatu"]', testData.certification);
        // await page.fill('input[placeholder="Wystawca"]', testData.certIssuer);
        // await page.fill('input[placeholder="Data"]', testData.certDate);

        // Wait for preview to stabilize
        await page.waitForTimeout(1000);

        // 4. Iterate through all templates and capture snapshots
        // Navigate to Template tab (new Tabs-based UI)
        await page.getByText('Szablon').click();
        await page.waitForSelector('[data-testid="template-option"]');

        const templateOptions = await page.getByTestId('template-option').all();

        for (let i = 0; i < templateOptions.length; i++) {
            // Re-query to avoid stale elements
            const options = await page.getByTestId('template-option').all();
            const option = options[i];
            const templateName = await option.getAttribute('data-template-name');
            console.log(`📸 Capturing snapshot for: ${templateName}`);

            // Skip placeholder templates
            if (templateName === 'Nowy Szablon') {
                console.log(`⏭️  Skipping placeholder template: ${templateName}`);
                continue;
            }

            // Select template
            await option.click();

            // Wait for preview to update and render
            await page.waitForTimeout(1500);

            // Capture the preview section
            const previewSection = page.locator('#preview-section');

            // Take snapshot with template name
            const snapshotName = `template-${templateName?.toLowerCase().replace(/\s+/g, '-')}.png`;
            await expect(previewSection).toHaveScreenshot(snapshotName, {
                maxDiffPixels: 100, // Allow minor anti-aliasing differences
                timeout: 10000
            });

            console.log(`✅ Snapshot captured: ${snapshotName}`);

            // No need to re-open, we're in the tab already
        }
    });
});
