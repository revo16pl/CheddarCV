import { FastifyInstance } from 'fastify';
import { db } from '../db/index.js';
import { templates, cvDocuments } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

export async function templateRoutes(server: FastifyInstance) {
    // GET /api/templates - List all Templates
    server.get('/api/templates', async (request, reply) => {
        try {
            const tmpls = await db.select().from(templates);
            return tmpls;
        } catch (err) {
            server.log.error(err);
            return reply.status(500).send({ error: 'Failed to fetch templates' });
        }
    });

    // POST /api/templates - Create a new template
    server.post('/api/templates', async (request, reply) => {
        try {
            const body = request.body as any;
            const newId = randomUUID();
            const now = new Date().toISOString();

            await db.insert(templates).values({
                id: newId,
                name: body.name || 'New Template',
                html: body.html || '<div>New Template</div>',
                css: body.css || '',
                thumbnail: body.thumbnail || null,
                createdAt: now,
                updatedAt: now
            });

            return { id: newId };
        } catch (err) {
            server.log.error(err);
            return reply.status(500).send({ error: 'Failed to create template' });
        }
    });

    // PUT /api/templates/:id - Update a template
    server.put('/api/templates/:id', async (request, reply) => {
        try {
            const { id } = request.params as { id: string };
            const body = request.body as any;

            // Protect system templates
            const existing = await db.query.templates.findFirst({
                where: eq(templates.id, id)
            });

            if (existing && existing.isSystem) {
                return reply.status(403).send({ error: 'System templates cannot be modified directly. Duplicate the template to make changes.' });
            }

            const now = new Date().toISOString();

            const updatePayload: any = {
                updatedAt: now
            };

            if (body.name) updatePayload.name = body.name;
            if (body.html) updatePayload.html = body.html;
            if (body.css) updatePayload.css = body.css;
            if (body.thumbnail) updatePayload.thumbnail = body.thumbnail;

            await db.update(templates)
                .set(updatePayload)
                .where(eq(templates.id, id));

            return { success: true };
        } catch (err) {
            server.log.error(err);
            return reply.status(500).send({ error: 'Failed to update template' });
        }
    });

    // DELETE /api/templates/:id - Delete a template
    server.delete('/api/templates/:id', async (request, reply) => {
        try {
            const { id } = request.params as { id: string };

            // Check if system template
            const template = await db.query.templates.findFirst({
                where: eq(templates.id, id)
            });

            if (template && template.isSystem) {
                return reply.status(403).send({ error: 'System templates cannot be deleted.' });
            }

            // Check if any documents use this template
            const docsUsingTemplate = await db.query.cvDocuments.findFirst({
                where: eq(cvDocuments.templateId, id)
            });

            if (docsUsingTemplate) {
                return reply.status(400).send({ error: 'Cannot delete template that is in use by CVs' });
            }

            await db.delete(templates).where(eq(templates.id, id));

            return { success: true };
        } catch (err) {
            server.log.error(err);
            return reply.status(500).send({ error: 'Failed to delete template' });
        }
    });
}
