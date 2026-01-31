import { db } from './index.js';
import { templates } from './schema.js';
import { randomUUID } from 'crypto';
import { eq } from 'drizzle-orm';

import { SYSTEM_TEMPLATES } from '../templates/index.js';

export async function setupDatabase() {
    console.log('🔄 Initializing database...');

    try {
        for (const temp of SYSTEM_TEMPLATES) {
            const existing = await db.query.templates.findFirst({
                where: eq(templates.name, temp.name)
            });

            if (!existing) {
                console.log(`🌱 Seeding template: ${temp.name}...`);
                await db.insert(templates).values({
                    id: randomUUID(),
                    name: temp.name,
                    html: temp.html,
                    css: temp.css,
                    isSystem: true,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                });
            } else {
                if (existing.isSystem) {
                    await db.update(templates)
                        .set({
                            html: temp.html,
                            css: temp.css,
                            updatedAt: new Date().toISOString()
                        })
                        .where(eq(templates.id, existing.id));
                    console.log(`   Refreshed content for: ${temp.name}`);
                }
            }
        }
        console.log('✅ Database initialization complete.');
    } catch (e: any) {
        if (e.message && e.message.includes('no such table')) {
            console.error('❌ Tables missing! Please run `npx drizzle-kit push` to create the schema.');
        } else {
            console.error('❌ Database initialization failed:', e);
        }
    }
}
