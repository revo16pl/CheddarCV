import { db } from '../db/index.js';
import { templates } from '../db/schema.js';
import { randomUUID } from 'crypto';
import { eq } from 'drizzle-orm';
import fs from 'fs';
import path from 'path';
import { SYSTEM_TEMPLATES } from '../templates/index.js';

// Load thumbnails
let thumbnails: Record<string, string> = {};
try {
    const thumbPath = path.join(process.cwd(), 'server', 'thumbnails_base64.json');
    if (fs.existsSync(thumbPath)) {
        thumbnails = JSON.parse(fs.readFileSync(thumbPath, 'utf-8'));
        console.log('Loaded thumbnails for:', Object.keys(thumbnails).join(', '));
    } else {
        // Fallback: try loading from root
        const rootThumbPath = path.join(process.cwd(), 'thumbnails_base64.json');
        if (fs.existsSync(rootThumbPath)) {
            thumbnails = JSON.parse(fs.readFileSync(rootThumbPath, 'utf-8'));
            console.log('Loaded thumbnails (root) for:', Object.keys(thumbnails).join(', '));
        }
    }
} catch (e) {
    console.error('Failed to load thumbnails:', e);
}

async function addTemplates() {
    console.log('🎨 Adding/Updating professional system templates...');

    // Map templates with their metadata
    const templatesWithMetadata = SYSTEM_TEMPLATES.map(template => ({
        id: randomUUID(),
        name: template.name,
        html: template.html,
        css: template.css,
        isSystem: true,
        thumbnail: thumbnails[template.name] || ''
    }));

    // Insert or Update templates
    for (const template of templatesWithMetadata) {
        // Check if template with this name already exists
        const existing = await db.query.templates.findFirst({
            where: eq(templates.name, template.name)
        });

        if (existing) {
            await db.update(templates).set({
                html: template.html,
                css: template.css,
                isSystem: true,
                thumbnail: template.thumbnail,
                updatedAt: new Date().toISOString()
            }).where(eq(templates.id, existing.id));
            console.log(`✅ Template '${template.name}' updated.`);
        } else {
            await db.insert(templates).values({
                ...template,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
            console.log(`✅ Template '${template.name}' added.`);
        }
    }

    console.log('✨ All system templates managed successfully.');
    process.exit(0);
}

addTemplates().catch(err => {
    console.error(err);
    process.exit(1);
});
