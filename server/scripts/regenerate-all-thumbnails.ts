import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALL_TEMPLATES = [
    'Minimalist',
    'Modern Azure',
    'Creative Slate',
    'Classic Serif',
    'Creative UX',
    'Professional'
];

async function regenerateAllThumbnails() {
    console.log('🎨 Regenerating thumbnails for all templates...\n');
    console.log('⚠️  This will capture ONLY the CV page (A4 format)\n');

    const browser = await chromium.launch({ headless: false }); // headless: false to see what's happening
    const page = await browser.newPage();

    try {
        // Navigate to the app
        console.log('📡 Connecting to http://localhost:5173...');
        await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });

        // Navigate to admin panel
        console.log('🔐 Opening admin panel...');
        await page.click('[title="Panel Administratora"]');
        await page.waitForTimeout(2000);

        const thumbnails: Record<string, { mimeType: string; base64: string }> = {};

        for (const templateName of ALL_TEMPLATES) {
            console.log(`\n📸 Processing: ${templateName}`);

            // Scroll to top first
            await page.evaluate(() => window.scrollTo(0, 0));
            await page.waitForTimeout(1000);

            // Find the template card by exact text match
            const templateCard = page.locator(`text="${templateName}"`).first();
            await templateCard.scrollIntoViewIfNeeded();
            await page.waitForTimeout(500);

            // Get the parent card container
            const cardContainer = templateCard.locator('xpath=ancestor::div[contains(@class, "group")]').first();

            // Hover over the card to show the overlay
            await cardContainer.hover();
            await page.waitForTimeout(500);

            // Click the edit/view button (first button in the overlay)
            const editButton = cardContainer.locator('button').first();
            await editButton.click();

            // Wait for modal to open
            await page.waitForSelector('[role="dialog"]', { state: 'visible' });
            console.log('   ⏳ Waiting for template to render...');

            // Wait longer for the template to fully render
            await page.waitForTimeout(4000);

            // Verify the modal title shows the correct template name
            const modalTitle = await page.locator('[role="dialog"] h2').first().textContent();
            if (!modalTitle?.includes(templateName)) {
                console.warn(`   ⚠️  Warning: Modal shows "${modalTitle}" but expected "${templateName}"`);
            }

            // Find the CV page container (the one with transform: scale(0.5))
            const cvPageContainer = page.locator('div[style*="transform: scale(0.5)"][style*="width: 210mm"]').first();

            if (await cvPageContainer.count() > 0) {
                // Take screenshot of ONLY the CV page
                const screenshotBuffer = await cvPageContainer.screenshot({
                    type: 'png'
                });

                // Convert to base64
                const base64 = screenshotBuffer.toString('base64');

                thumbnails[templateName] = {
                    mimeType: 'image/png',
                    base64: base64
                };

                console.log(`   ✅ Generated thumbnail (${(screenshotBuffer.length / 1024).toFixed(1)} KB)`);

                // Save individual PNG file for verification
                const pngPath = path.join(__dirname, '..', '..', '.gemini', 'antigravity', 'brain', '2ba43a3c-2e6e-43ae-b924-0ee0e193eed0', `thumb_${templateName.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.png`);
                fs.mkdirSync(path.dirname(pngPath), { recursive: true });
                fs.writeFileSync(pngPath, screenshotBuffer);
                console.log(`   💾 Saved to: ${path.basename(pngPath)}`);
            } else {
                console.error(`   ❌ Could not find CV page container for ${templateName}`);
            }

            // Close modal and wait for it to fully close
            await page.keyboard.press('Escape');
            await page.waitForSelector('[role="dialog"]', { state: 'hidden' });
            await page.waitForTimeout(1500); // Extra wait to ensure modal is fully closed
        }

        // Save all thumbnails to JSON
        const outputPath = path.join(__dirname, '..', 'thumbnails_base64.json');
        fs.writeFileSync(outputPath, JSON.stringify(thumbnails, null, 2));
        console.log(`\n💾 Saved all thumbnails to thumbnails_base64.json`);
        console.log(`📊 Total templates processed: ${Object.keys(thumbnails).length}`);

    } catch (error) {
        console.error('❌ Error generating thumbnails:', error);
        throw error;
    } finally {
        await browser.close();
    }
}

regenerateAllThumbnails()
    .then(() => {
        console.log('\n✨ Thumbnail regeneration complete!');
        console.log('💡 Next step: Run `npx tsx server/scripts/update-thumbnails.ts` to update the database');
        process.exit(0);
    })
    .catch(err => {
        console.error('Failed:', err);
        process.exit(1);
    });
