
import { db } from '../db/index.js';
import { templates, cvDocuments, cvVersions } from '../db/schema.js';
import { like } from 'drizzle-orm';

async function cleanup() {
    console.log('Cleaning up junk templates...');

    // Delete templates containing "Nowy Szablon" in name OR having messy content
    // Specifically target the one failing tests: "dasdsadsadas Nowy Szablon"
    try {
        const result = await db.delete(templates)
            .where(like(templates.name, '%Nowy Szablon%'))
            .returning();

        console.log(`Deleted ${result.length} junk templates.`);
        result.forEach(t => console.log(`- Deleted: ${t.name} (${t.id})`));
    } catch (e) {
        console.error('Error deleting templates:', e);
    }

    // Delete ALL CV documents (requested by user to clear >50 test docs)
    console.log('Cleaning up all CV documents...');
    try {
        // Delete versions first to be safe (though cascade should handle it)
        const deletedVersions = await db.delete(cvVersions).returning();
        const deletedDocs = await db.delete(cvDocuments).returning();
        console.log(`Deleted ${deletedDocs.length} documents and ${deletedVersions.length} versions.`);
    } catch (e) {
        console.error('Error deleting documents:', e);
    }
}

cleanup().catch(console.error);
