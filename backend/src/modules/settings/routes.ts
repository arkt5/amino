import type { FastifyInstance } from 'fastify';
import { authenticate } from '../auth/middleware.js';
import { badRequest } from '../../lib/errors.js';
import { updateChatPermissionSchema, updateNotificationsSchema } from './schema.js';
import { getUserSettings, unblockUser, updateChatPermission, updateNotifications } from './service.js';

export async function settingsRoutes(app: FastifyInstance): Promise<void> {
  app.get('/me/settings', { preHandler: authenticate }, async (request) => {
    const settings = await getUserSettings(request.user!.uid);
    return { settings };
  });

  app.patch('/me/settings/notifications', { preHandler: authenticate }, async (request) => {
    const parsed = updateNotificationsSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('settings/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    await updateNotifications(request.user!.uid, parsed.data.enabled);
    return { ok: true };
  });

  app.patch('/me/settings/chat-permission', { preHandler: authenticate }, async (request) => {
    const parsed = updateChatPermissionSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('settings/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    await updateChatPermission(request.user!.uid, parsed.data.policy);
    return { ok: true };
  });

  app.delete('/me/settings/blocked-users/:userId', { preHandler: authenticate }, async (request) => {
    const { userId } = request.params as { userId: string };
    await unblockUser(request.user!.uid, userId);
    return { ok: true };
  });
}
