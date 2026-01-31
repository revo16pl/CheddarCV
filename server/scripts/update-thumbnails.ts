import { db } from '../db/index.js';
import { templates } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function updateThumbnails() {
    console.log('🔄 Updating template thumbnails in database...\n');

    // Load thumbnails from JSON file
    const thumbnailsPath = path.join(__dirname, '..', 'thumbnails_base64.json');

    if (!fs.existsSync(thumbnailsPath)) {
        console.error('❌ thumbnails_base64.json not found!');
        console.log('💡 Run: npx tsx server/scripts/process-thumbnails.ts first');
        process.exit(1);
    }

    const thumbnailsData = JSON.parse(fs.readFileSync(thumbnailsPath, 'utf-8'));
    console.log(`📦 Loaded thumbnails for: ${Object.keys(thumbnailsData).join(', ')}\n`);

    // Get all templates from database
    const allTemplates = await db.select().from(templates);
    console.log(`📊 Found ${allTemplates.length} templates in database\n`);

    let updated = 0;
    let skipped = 0;

    for (const template of allTemplates) {
        const thumbnailData = thumbnailsData[template.name];

        if (thumbnailData) {
            // Update template with thumbnail
            await db.update(templates)
                .set({
                    thumbnail: thumbnailData,
                    updatedAt: new Date().toISOString()
                })
                .where(eq(templates.id, template.id));

            console.log(`✅ Updated: ${template.name}`);
            updated++;
        } else {
            console.log(`⚠️  Skipped: ${template.name} (no thumbnail available)`);
            skipped++;
        }
    }

    console.log(`\n📈 Summary:`);
    console.log(`   ✅ Updated: ${updated}`);
    console.log(`   ⚠️  Skipped: ${skipped}`);
    console.log(`   📊 Total: ${allTemplates.length}`);

    // Verify the update
    console.log(`\n🔍 Verifying updates...`);
    const verifyTemplates = await db.select().from(templates);

    for (const template of verifyTemplates) {
        if (template.thumbnail && typeof template.thumbnail === 'object') {
            const thumb = template.thumbnail as any;
            if (thumb.mimeType && thumb.base64) {
                console.log(`✅ ${template.name}: Valid thumbnail (${(thumb.base64.length / 1024).toFixed(1)} KB)`);
            } else {
                console.log(`❌ ${template.name}: Invalid thumbnail structure`);
            }
        } else {
            console.log(`⚠️  ${template.name}: No thumbnail`);
        }
    }

    console.log('\n✨ Migration complete!');
    process.exit(0);
}

updateThumbnails().catch(err => {
    console.error('❌ Migration failed:', err);
    process.exit(1);
});
