import { z } from 'zod';

export const searchQuerySchema = z.object({
  tab: z.enum(['communities', 'users', 'chats', 'others']),
  q: z.string().trim().min(1).max(100),
});

export type SearchQueryInput = z.infer<typeof searchQuerySchema>;
