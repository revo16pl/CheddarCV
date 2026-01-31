import Fastify from 'fastify';
import { db } from './db/index.js';
import { setupDatabase } from './db/setup.js';

const server = Fastify({
    logger: true
});

import { documentRoutes } from './routes/documents.js';
import { templateRoutes } from './routes/templates.js';
import { settingsRoutes } from './routes/settings.js';
import { aiRoutes } from './routes/ai.js';
import { versionRoutes } from './routes/versions.js';

// Run DB Setup
setupDatabase();

server.register(documentRoutes);
server.register(templateRoutes);
server.register(settingsRoutes);
server.register(aiRoutes);
server.register(versionRoutes);

server.get('/api/health', async (request, reply) => {
    return { status: 'ok', message: 'CheddarCV Backend Online', db: 'connected' };
});

const start = async () => {
    try {
        await server.listen({ port: 3000 });
        console.log('Server running on http://localhost:3000');
    } catch (err) {
        server.log.error(err);
        process.exit(1);
    }
};

start();
