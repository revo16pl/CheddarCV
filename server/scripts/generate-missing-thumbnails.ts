import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TEMPLATES_TO_GENERATE = ['Creative UX', 'Professional'];

async function generateMissingThumbnails() {
    console.log('🎨 Generating missing thumbnails using Playwright...\n');

    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    try {
        // Navigate to the app
        console.log('📡 Connecting to http://localhost:5173...');
        await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });

        // Navigate to admin panel - use title attribute selector
        console.log('🔐 Opening admin panel...');
        await page.click('[title="Panel Administratora"]');
        await page.waitForTimeout(1500);

        const thumbnails: Record<string, { mimeType: string; base64: string }> = {};

        for (const templateName of TEMPLATES_TO_GENERATE) {
            console.log(`\n📸 Processing: ${templateName}`);

            // Find and click the template card
            const templateCard = page.locator(`text="${templateName}"`).first();
            await templateCard.scrollIntoViewIfNeeded();
            await page.waitForTimeout(500);

            // Click the edit/view button
            const editButton = page.locator(`[data-testid="template-card-${templateName}"] button, button[title*="${templateName}"]`).first();
            if (await editButton.count() === 0) {
                // Fallback: find by proximity to template name
                await templateCard.click();
            } else {
                await editButton.click();
            }

            // Wait for modal to open and preview to render
            await page.waitForSelector('[role="dialog"]', { state: 'visible' });
            await page.waitForTimeout(2000); // Give time for template to render

            // Find the preview container
            const previewContainer = page.locator('.shadow-2xl.bg-white').first();

            if (await previewContainer.count() > 0) {
                // Take screenshot of the preview
                const screenshotBuffer = await previewContainer.screenshot({
                    type: 'png'
                });

                // Convert to base64
                const base64 = screenshotBuffer.toString('base64');

                thumbnails[templateName] = {
                    mimeType: 'image/png',
                    base64: base64
                };

                console.log(`✅ Generated thumbnail (${(screenshotBuffer.length / 1024).toFixed(1)} KB)`);

                // Save individual PNG file for reference
                const pngPath = path.join(__dirname, '..', '..', '.gemini', 'antigravity', 'brain', '2ba43a3c-2e6e-43ae-b924-0ee0e193eed0', `thumb_${templateName.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.png`);
                fs.mkdirSync(path.dirname(pngPath), { recursive: true });
                fs.writeFileSync(pngPath, screenshotBuffer);
                console.log(`💾 Saved to: ${pngPath}`);
            } else {
                console.error(`❌ Could not find preview container for ${templateName}`);
            }

            // Close modal
            await page.keyboard.press('Escape');
            await page.waitForTimeout(500);
        }

        // Load existing thumbnails
        const existingPath = path.join(__dirname, '..', 'thumbnails_base64.json');
        let allThumbnails: Record<string, { mimeType: string; base64: string }> = {};

        if (fs.existsSync(existingPath)) {
            allThumbnails = JSON.parse(fs.readFileSync(existingPath, 'utf-8'));
            console.log(`\n📦 Loaded ${Object.keys(allThumbnails).length} existing thumbnails`);
        }

        // Merge with new thumbnails
        Object.assign(allThumbnails, thumbnails);

        // Save updated thumbnails
        fs.writeFileSync(existingPath, JSON.stringify(allThumbnails, null, 2));
        console.log(`\n💾 Updated thumbnails_base64.json`);
        console.log(`📊 Total templates: ${Object.keys(allThumbnails).length}`);

    } catch (error) {
        console.error('❌ Error generating thumbnails:', error);
        throw error;
    } finally {
        await browser.close();
    }
}

generateMissingThumbnails()
    .then(() => {
        console.log('\n✨ Thumbnail generation complete!');
        console.log('💡 Next step: Run `npx tsx server/scripts/update-thumbnails.ts` to update the database');
        process.exit(0);
    })
    .catch(err => {
        console.error('Failed:', err);
        process.exit(1);
    });
