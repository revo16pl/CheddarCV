import { FastifyInstance } from 'fastify';
import { db } from '../db/index.js';
import { cvDocuments, templates } from '../db/schema.js';
import { desc, eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

export async function documentRoutes(server: FastifyInstance) {
    // GET /api/documents - List all CVs
    server.get('/api/documents', async (request, reply) => {
        try {
            const docs = await db.select().from(cvDocuments).orderBy(desc(cvDocuments.updatedAt));
            return docs;
        } catch (err) {
            server.log.error(err);
            return reply.status(500).send({ error: 'Failed to fetch documents' });
        }
    });



    // POST /api/documents - Create a new Draft CV
    server.post('/api/documents', async (request, reply) => {
        try {
            // 1. We need a "Base Template" to start with.
            // Currently, we default to the first template found in the DB (usually "Minimalist").
            // FUTURE IMPROVEMENT: Allow passing a specific template ID from the frontend.
            const template = await db.query.templates.findFirst();

            if (!template) {
                // If the DB is empty (no templates), we can't create a CV.
                // Run `npx tsx server/scripts/fix-template.ts` or ensure setup ran correctly.
                return reply.status(500).send({ error: 'No templates available to create CV' });
            }

            const newId = randomUUID();
            const now = new Date().toISOString();

            // Default empty data structure
            // 2. Prepare the default data for a new CV.
            const defaultData = {
                personal: {
                    firstName: 'Jan',
                    lastName: 'Kowalski',
                    jobTitle: 'Software Engineer',
                    phone: '+48 123 456 789',
                    email: 'jan.kowalski@example.com',
                    location: 'Warszawa, Polska',
                    links: [
                        { label: 'LinkedIn', url: 'https://linkedin.com/in/jankowalski' },
                        { label: 'GitHub', url: 'https://github.com/jankowalski' }
                    ]
                },
                summary: 'Doświadczony programista z pasją do tworzenia skalowalnych aplikacji webowych. Specjalizuję się w JavaScript, TypeScript oraz nowoczesnych frameworkach frontendowych.',
                experience: [
                    {
                        id: randomUUID(),
                        jobTitle: 'Senior Frontend Developer',
                        employer: 'Tech Solutions Sp. z o.o.',
                        startDate: '01/2020',
                        endDate: 'Obecnie',
                        description: '<ul><li>Projektowanie i wdrażanie nowych funkcjonalności w aplikacji SaaS.</li><li>Optymalizacja wydajności i poprawa czasu ładowania strony o 40%.</li><li>Mentoring młodszych programistów.</li></ul>'
                    }
                ],
                education: [
                    {
                        id: randomUUID(),
                        school: 'Politechnika Warszawska',
                        degree: 'Inżynier Oprogramowania',
                        startDate: '09/2015',
                        endDate: '06/2019'
                    }
                ],
                skills: [
                    { id: randomUUID(), name: 'JavaScript', level: 'Expert' },
                    { id: randomUUID(), name: 'React', level: 'Advanced' },
                    { id: randomUUID(), name: 'Node.js', level: 'Intermediate' }
                ],
                languages: [
                    { id: randomUUID(), name: 'Angielski', level: 'C1' },
                    { id: randomUUID(), name: 'Polski', level: 'Ojczysty' }
                ],
                projects: [
                    {
                        id: randomUUID(),
                        name: 'E-commerce Platform',
                        role: 'Lead Developer',
                        link: 'https://github.com/jankowalski/ecommerce',
                        description: 'Kompleksowa platforma sprzedażowa zbudowana z użyciem Next.js i Stripe.'
                    }
                ],
                certifications: [],
                interests: 'Nowe technologie, podróże, fotografia cyfrowa.',
                gdpr: 'Wyrażam zgodę na przetwarzanie moich danych osobowych dla potrzeb niezbędnych do realizacji procesu rekrutacji (zgodnie z ustawą z dnia 10 maja 2018 roku o ochronie danych osobowych (Dz. Ustaw z 2018, poz. 1000) oraz zgodnie z Rozporządzeniem Parlamentu Europejskiego i Rady (UE) 2016/679 z dnia 27 kwietnia 2016 r. w sprawie ochrony osób fizycznych w związku z przetwarzaniem danych osobowych i w sprawie swobodnego przepływu takich danych oraz uchylenia dyrektywy 95/46/WE (RODO)).'
            };

            const newDoc = {
                id: newId,
                fileName: 'Untitled CV',
                isReady: false,
                templateId: template.id,
                // Drizzle ORM feature: For columns defined as mode: 'json',
                // we simply pass the Javascript Object. Drizzle handles JSON.stringify() automatically.
                data: defaultData,
                thumbnail: null,
                createdAt: now,
                updatedAt: now
            };

            // Correction: For 'json' mode we pass the object, correct.
            // 3. Save to Database
            await db.insert(cvDocuments).values({
                ...newDoc,
                // We cast to 'any' here just to satisfy TypeScript if the schema inference is slightly off,
                // but at runtime, Drizzle stringifies this object.
                data: defaultData as any,
                thumbnail: null
            });

            return { id: newId };
        } catch (err) {
            server.log.error(err);
            return reply.status(500).send({ error: 'Failed to create document' });
        }
    });

    // GET /api/documents/:id - Get a single CV
    server.get('/api/documents/:id', async (request, reply) => {
        try {
            const { id } = request.params as { id: string };
            const doc = await db.query.cvDocuments.findFirst({
                where: eq(cvDocuments.id, id),
                with: {
                    template: true
                }
            });

            if (!doc) {
                return reply.status(404).send({ error: 'Document not found' });
            }

            return doc;
        } catch (err) {
            server.log.error(err);
            return reply.status(500).send({ error: 'Failed to fetch document' });
        }
    });

    // PUT /api/documents/:id - Update a CV
    server.put('/api/documents/:id', async (request, reply) => {
        try {
            const { id } = request.params as { id: string };
            const body = request.body as any;

            // We expect the body to contain { data: ... } or just be the data object to merge?
            // For simplicity, let's say we send the full payload { data: ..., fileName: ... }
            // Or just the 'data' field. Let's assume we update the 'data' column.

            const now = new Date().toISOString();

            const updatePayload: any = {
                updatedAt: now
            };

            if (body.data) updatePayload.data = body.data;
            if (body.fileName) updatePayload.fileName = body.fileName;
            if (body.isReady !== undefined) updatePayload.isReady = body.isReady;
            if (body.thumbnail) updatePayload.thumbnail = body.thumbnail;
            if (body.templateId) {
                server.log.info({ msg: 'Updating templateId', newTemplateId: body.templateId });
                updatePayload.templateId = body.templateId;
            } else {
                server.log.info('No templateId in body');
            }

            await db.update(cvDocuments)
                .set(updatePayload)
                .where(eq(cvDocuments.id, id));

            return { success: true };
        } catch (err) {
            server.log.error(err);
            return reply.status(500).send({ error: 'Failed to update document' });
        }
    });

    // POST /api/documents/:id/duplicate - Duplicate a CV
    server.post('/api/documents/:id/duplicate', async (request, reply) => {
        try {
            const { id } = request.params as { id: string };

            const doc = await db.query.cvDocuments.findFirst({
                where: eq(cvDocuments.id, id)
            });

            if (!doc) {
                return reply.status(404).send({ error: 'Document not found' });
            }

            const newId = randomUUID();
            const now = new Date().toISOString();

            // Create new document based on existing one
            await db.insert(cvDocuments).values({
                ...doc,
                id: newId,
                fileName: `${doc.fileName} (Kopia)`,
                createdAt: now,
                updatedAt: now,
                // Ensure data is passed correctly (it's already an object because of json mode)
                data: doc.data as any,
                // Reset thumbnail if we want, or keep it? Keeping it makes sense for a copy.
                thumbnail: doc.thumbnail
            });

            return { id: newId };
        } catch (err) {
            server.log.error(err);
            return reply.status(500).send({ error: 'Failed to duplicate document' });
        }
    });

    // DELETE /api/documents/:id - Delete a CV
    server.delete('/api/documents/:id', async (request, reply) => {
        try {
            const { id } = request.params as { id: string };

            await db.delete(cvDocuments).where(eq(cvDocuments.id, id));

            return { success: true };
        } catch (err) {
            server.log.error(err);
            return reply.status(500).send({ error: 'Failed to delete document' });
        }
    });

    // POST /api/documents/:id/export - Generate PDF
    server.post('/api/documents/:id/export', async (request, reply) => {
        try {
            const { id } = request.params as { id: string };

            // Fetch doc with template
            const doc = await db.query.cvDocuments.findFirst({
                where: eq(cvDocuments.id, id),
                with: { template: true }
            });

            if (!doc || !doc.template) {
                return reply.status(404).send({ error: 'Document or template not found' });
            }

            // We need to import the service dynamically or at top level. 
            // TSX handles imports fine.
            const { generatePdf } = await import('../services/pdf.js');

            const pdfBuffer = await generatePdf(
                { html: doc.template.html, css: doc.template.css },
                doc.data // doc.data is already an object due to 'json' mode
            );

            reply.header('Content-Type', 'application/pdf');
            const filename = doc.fileName || 'cv';
            // Safe ASCII name for legacy clients (replace non-standard chars with _)
            const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
            // Full UTF-8 name for modern clients
            const encodedFilename = encodeURIComponent(filename).replace(/'/g, '%27');

            reply.header('Content-Type', 'application/pdf');
            reply.header('Content-Disposition', `attachment; filename="${safeFilename}.pdf"; filename*=UTF-8''${encodedFilename}.pdf`);
            return reply.send(pdfBuffer);

        } catch (err) {
            server.log.error(err);
            return reply.status(500).send({ error: 'Failed to generate PDF' });
        }
    });



}
