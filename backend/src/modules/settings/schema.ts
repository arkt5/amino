import { z } from 'zod';

export const updateNotificationsSchema = z.object({
  enabled: z.boolean(),
});

export const updateChatPermissionSchema = z.object({
  policy: z.enum(['all', 'following', 'off']),
});
