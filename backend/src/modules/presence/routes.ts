import type { FastifyInstance } from 'fastify';
import { authenticate } from '../auth/middleware.js';
import { clearPresence, getOnlineUserIds, writeHeartbeat } from './service.js';

export async function presenceRoutes(app: FastifyInstance): Promise<void> {
  app.post('/communities/:communityId/presence/heartbeat', { preHandler: authenticate }, async (request) => {
    const { communityId } = request.params as { communityId: string };
    await writeHeartbeat(communityId, request.user!.uid);
    return { ok: true };
  });

  app.delete('/communities/:communityId/presence', { preHandler: authenticate }, async (request) => {
    const { communityId } = request.params as { communityId: string };
    await clearPresence(communityId, request.user!.uid);
    return { ok: true };
  });

  app.get('/communities/:communityId/presence/online', { preHandler: authenticate }, async (request) => {
    const { communityId } = request.params as { communityId: string };
    const userIds = await getOnlineUserIds(communityId, request.user!.uid);
    return { userIds };
  });
}
