import { db } from '../index.js';
import { templates } from '../schema.js';
import { eq } from 'drizzle-orm';

/**
 * Migration: Fix template field names to match data model
 * 
 * Changes:
 * - {{position}} → {{jobTitle}}
 * - {{company}} → {{employer}}
 * - {{startMonth}} → {{startDate}}
 * - {{endMonth}} → {{endDate}}
 */
export async function migrateTemplateFields() {
    console.log('🔄 Migrating template field names...');

    const allTemplates = await db.select().from(templates);

    console.log(`Found ${allTemplates.length} templates in database`);

    if (allTemplates.length === 0) {
        console.log('⚠️  No templates found to migrate');
        return;
    }

    let migratedCount = 0;

    for (const template of allTemplates) {
        let updatedHtml = template.html;
        let changed = false;

        // Replace field names
        const replacements = [
            { from: /\{\{position\}\}/g, to: '{{jobTitle}}' },
            { from: /\{\{company\}\}/g, to: '{{employer}}' },
            { from: /\{\{startMonth\}\}/g, to: '{{startDate}}' },
            { from: /\{\{endMonth\}\}/g, to: '{{endDate}}' },
            // Replace .value accessors with richText helper
            { from: /\{\{\{summary\.value\}\}\}/g, to: '{{richText summary}}' },
            { from: /\{\{\{description\.value\}\}\}/g, to: '{{richText description}}' }
        ];

        for (const { from, to } of replacements) {
            if (from.test(updatedHtml)) {
                const beforeChange = updatedHtml;
                updatedHtml = updatedHtml.replace(from, to);
                changed = true;
                console.log(`    - Replaced: ${from} → ${to}`);
                console.log(`      Before: ${beforeChange.substring(0, 100)}...`);
                console.log(`      After:  ${updatedHtml.substring(0, 100)}...`);
            }
        }

        if (changed) {
            await db.update(templates)
                .set({
                    html: updatedHtml,
                    updatedAt: new Date().toISOString()
                })
                .where(eq(templates.id, template.id));

            migratedCount++;
            console.log(`  ✓ Updated template: ${template.name}`);
        } else {
            console.log(`  - No changes needed for: ${template.name}`);
        }
    }

    console.log(`✅ Migration complete: ${migratedCount}/${allTemplates.length} templates updated`);
}

// Run migration immediately
migrateTemplateFields()
    .then(() => {
        console.log('Migration script completed');
        process.exit(0);
    })
    .catch((error) => {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    });
