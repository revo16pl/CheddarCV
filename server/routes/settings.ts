import { FastifyInstance } from 'fastify';
import { db } from '../db';
import { settings } from '../db/schema';
import { eq } from 'drizzle-orm';

export async function settingsRoutes(server: FastifyInstance) {
    server.get('/api/settings', async (request, reply) => {
        const result = await db.select().from(settings).limit(1);
        const apiKey = result[0]?.apiKey || '';
        // Return masked key for security if needed, or full key for local app simplicity
        // For local app, returning full key is acceptable UX so user can see what they typed
        return { apiKey };
    });

    server.put<{ Body: { apiKey: string } }>('/api/settings', async (request, reply) => {
        const { apiKey } = request.body;

        // Upsert logic (since SQLite id is 1 for singleton)
        // Check if exists
        const existing = await db.select().from(settings).limit(1);

        if (existing.length === 0) {
            await db.insert(settings).values({
                id: 1,
                apiKey,
                updatedAt: new Date().toISOString()
            });
        } else {
            await db.update(settings)
                .set({ apiKey, updatedAt: new Date().toISOString() })
                .where(eq(settings.id, 1));
        }

        return { success: true };
    });
}
