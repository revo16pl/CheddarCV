import { FastifyInstance } from 'fastify';
import { generateCvOptimization } from '../services/ai';

export async function aiRoutes(server: FastifyInstance) {
    server.post<{ Body: { jobDescription: string; instructions?: string; cvContext: any } }>('/api/ai/generate', async (request, reply) => {
        const { jobDescription, instructions, cvContext } = request.body;

        if (!jobDescription) {
            return reply.status(400).send({ error: 'Job Description is required' });
        }

        try {
            const result = await generateCvOptimization({
                jobDescription,
                instructions,
                cvContext
            });
            return result;
        } catch (error: any) {
            request.log.error(error);
            return reply.status(500).send({ error: error.message || 'AI Generation Failed' });
        }
    });
}
