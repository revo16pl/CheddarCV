import { FastifyInstance } from 'fastify';
import { db } from '../db/index.js';
import { cvVersions, cvDocuments } from '../db/schema.js';
import { eq, desc, and, inArray } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import crypto from 'node:crypto';

// Helper to calculate SHA-256 hash of data
const calculateHash = (data: any) => {
    // Normalize data by parsing if string
    const dataObj = typeof data === 'string' ? JSON.parse(data) : data;

    // Recursive sort keys function
    const sortKeys = (obj: any): any => {
        if (Array.isArray(obj)) {
            return obj.map(sortKeys);
        } else if (obj !== null && typeof obj === 'object') {
            return Object.keys(obj)
                .sort()
                .reduce((acc: any, key) => {
                    acc[key] = sortKeys(obj[key]);
                    return acc;
                }, {});
        }
        return obj;
    };

    const sortedData = sortKeys(dataObj);
    return crypto
        .createHash('sha256')
        .update(JSON.stringify(sortedData))
        .digest('hex');
};

const MAX_VERSIONS = 25;

export async function versionRoutes(server: FastifyInstance) {
    // Create version snapshot (internal - called before AI changes)
    server.post<{ Params: { id: string }; Body: { data: any; templateId: string; description?: string } }>(
        '/api/cv/:id/versions',
        async (request, reply) => {
            const { id } = request.params;
            const { data, templateId, description } = request.body;

            try {
                // 1. Verify CV exists
                const cv = await db.query.cvDocuments.findFirst({
                    where: eq(cvDocuments.id, id),
                });

                if (!cv) {
                    return reply.status(404).send({ error: 'CV not found' });
                }

                // 2. Get current version count
                const existingVersions = await db.query.cvVersions.findMany({
                    where: eq(cvVersions.cvDocumentId, id),
                    orderBy: [desc(cvVersions.versionNumber)],
                });

                const nextVersionNumber = existingVersions.length > 0
                    ? existingVersions[0].versionNumber + 1
                    : 1;

                // 3. Smart Snapshotting: Check for duplicates
                const currentHash = calculateHash(data);
                const isDuplicate = existingVersions.slice(0, 5).some(v =>
                    calculateHash(v.data) === currentHash
                );

                if (isDuplicate) {
                    // Return existing latest version info instead of creating new
                    const latest = existingVersions[0];
                    request.log.info(`Skipped duplicate version creation for CV ${id}`);
                    return {
                        versionId: latest.id,
                        versionNumber: latest.versionNumber,
                        createdAt: latest.createdAt,
                        skipped: true
                    };
                }

                // 4. Create new version
                const newVersion = {
                    id: nanoid(),
                    cvDocumentId: id,
                    versionNumber: nextVersionNumber,
                    data: JSON.stringify(data),
                    templateId,
                    createdBy: 'ai_assistant',
                    createdAt: new Date().toISOString(),
                    description: description || `Version ${nextVersionNumber}`,
                };

                await db.insert(cvVersions).values(newVersion);

                // 5. Enforce max versions limit (FIFO - delete oldest)
                if (existingVersions.length >= MAX_VERSIONS) {
                    const versionsToDelete = existingVersions
                        .slice(MAX_VERSIONS - 1) // Keep MAX_VERSIONS - 1, delete rest
                        .map(v => v.id);

                    if (versionsToDelete.length > 0) {
                        await db.delete(cvVersions)
                            .where(
                                and(
                                    eq(cvVersions.cvDocumentId, id),
                                    inArray(cvVersions.id, versionsToDelete)
                                )
                            );
                    }
                }

                return {
                    versionId: newVersion.id,
                    versionNumber: newVersion.versionNumber,
                    createdAt: newVersion.createdAt,
                };
            } catch (error: any) {
                request.log.error('Version creation error:', error);
                console.error('Version creation error details:', {
                    message: error.message,
                    stack: error.stack,
                    cvId: id,
                    hasData: !!request.body?.data,
                    hasTemplateId: !!request.body?.templateId
                });
                return reply.status(500).send({ error: 'Failed to create version', details: error.message });
            }
        }
    );

    // List all versions for a CV
    server.get<{ Params: { id: string } }>(
        '/api/cv/:id/versions',
        async (request, reply) => {
            const { id } = request.params;

            try {
                const versions = await db.query.cvVersions.findMany({
                    where: eq(cvVersions.cvDocumentId, id),
                    orderBy: [desc(cvVersions.versionNumber)],
                });

                // Add preview data (Safe JSON parsing)
                const versionsWithPreview = versions.map(v => {
                    let data;
                    try {
                        data = typeof v.data === 'string' ? JSON.parse(v.data) : v.data;
                    } catch (e) {
                        console.error(`Failed to parse version data for ${v.id}`, e);
                        data = {}; // Fallback
                    }

                    return {
                        id: v.id,
                        versionNumber: v.versionNumber,
                        createdAt: v.createdAt,
                        description: v.description,
                        preview: {
                            summary: data.summary ? (typeof data.summary === 'string' ? data.summary : data.summary.value || '').slice(0, 100) + '...' : '',
                            skillsCount: Array.isArray(data.skills) ? data.skills.length : 0,
                            experienceCount: Array.isArray(data.experience) ? data.experience.length : 0,
                        },
                    };
                });

                return { versions: versionsWithPreview };
            } catch (error: any) {
                request.log.error(error);
                return reply.status(500).send({ error: 'Failed to fetch versions' });
            }
        }
    );

    // Restore a specific version
    server.post<{ Params: { id: string; versionId: string } }>(
        '/api/cv/:id/versions/:versionId/restore',
        async (request, reply) => {
            const { id, versionId } = request.params;

            try {
                // 1. Get the version to restore
                const version = await db.query.cvVersions.findFirst({
                    where: and(
                        eq(cvVersions.id, versionId),
                        eq(cvVersions.cvDocumentId, id)
                    ),
                });

                if (!version) {
                    return reply.status(404).send({ error: 'Version not found' });
                }

                // 2. Get current CV data
                const currentCv = await db.query.cvDocuments.findFirst({
                    where: eq(cvDocuments.id, id),
                });

                if (!currentCv) {
                    return reply.status(404).send({ error: 'CV not found' });
                }

                // 3. Create snapshot of current state before restore (Smart Snapshotting)
                const existingVersions = await db.query.cvVersions.findMany({
                    where: eq(cvVersions.cvDocumentId, id),
                    orderBy: [desc(cvVersions.versionNumber)],
                });

                // Calculate hashes to prevent duplicates
                const currentHash = calculateHash(currentCv.data);

                // Check if current state is identical to any of the last 5 versions
                // This prevents "toggle loops" (v1 -> v2 -> v1 -> v2) from spamming history
                const isDuplicate = existingVersions.slice(0, 5).some(v =>
                    calculateHash(v.data) === currentHash
                );

                if (!isDuplicate) {
                    const nextVersionNumber = existingVersions.length > 0
                        ? existingVersions[0].versionNumber + 1
                        : 1;

                    await db.insert(cvVersions).values({
                        id: nanoid(),
                        cvDocumentId: id,
                        versionNumber: nextVersionNumber,
                        data: JSON.stringify(currentCv.data),
                        templateId: currentCv.templateId,
                        createdBy: 'manual', // User-initiated restore
                        createdAt: new Date().toISOString(),
                        description: `Before restore to v${version.versionNumber}`,
                    });
                } else {
                    request.log.info(`Skipped backup creation for CV ${id} - content identical to recent version`);
                }

                // 4. Restore the version data
                const restoredData = typeof version.data === 'string' ? JSON.parse(version.data) : version.data;

                await db.update(cvDocuments)
                    .set({
                        data: restoredData,
                        templateId: version.templateId,
                        updatedAt: new Date().toISOString(),
                    })
                    .where(eq(cvDocuments.id, id));

                return {
                    success: true,
                    restoredData,
                };
            } catch (error: any) {
                request.log.error(error);
                return reply.status(500).send({ error: 'Failed to restore version' });
            }
        }
    );
}
