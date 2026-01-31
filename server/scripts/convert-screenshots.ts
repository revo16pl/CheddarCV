import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Use existing screenshots from previous conversations
const SCREENSHOT_FILES = {
    'Creative UX': '/Users/revo/.gemini/antigravity/brain/2ba43a3c-2e6e-43ae-b924-0ee0e193eed0/creative_ux_preview_modal_1769212750788.png',
    'Professional': '/Users/revo/.gemini/antigravity/brain/b6892479-e5d4-46b4-a94a-d39f3a1c9bcc/professional_verify_1769204871016.png'
};

async function convertScreenshotsToThumbnails() {
    console.log('🖼️  Converting existing screenshots to thumbnails...\n');

    const thumbnails: Record<string, { mimeType: string; base64: string }> = {};

    for (const [templateName, filePath] of Object.entries(SCREENSHOT_FILES)) {
        try {
            if (fs.existsSync(filePath)) {
                const buffer = fs.readFileSync(filePath);
                const base64 = buffer.toString('base64');

                thumbnails[templateName] = {
                    mimeType: 'image/png',
                    base64: base64
                };

                console.log(`✅ Processed ${templateName} (${(buffer.length / 1024).toFixed(1)} KB)`);
            } else {
                console.error(`❌ File not found: ${filePath}`);
            }
        } catch (e) {
            console.error(`❌ Error processing ${templateName}:`, e);
        }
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
    console.log(`\n✨ Conversion complete!`);
    console.log(`💡 Next step: Run \`npx tsx server/scripts/update-thumbnails.ts\` to update the database`);
}

convertScreenshotsToThumbnails()
    .then(() => process.exit(0))
    .catch(err => {
        console.error('Failed:', err);
        process.exit(1);
    });
