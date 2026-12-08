import type { FastifyInstance } from 'fastify';
import { badRequest } from '../../lib/errors';
import { searchQuerySchema } from './schema';
import { performSearch } from './service';

export async function searchRoutes(app: FastifyInstance): Promise<void> {
  app.get('/search', async (request) => {
    const parsed = searchQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      throw badRequest('search/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const results = await performSearch(parsed.data.tab, parsed.data.q);
    return { results };
  });
}
