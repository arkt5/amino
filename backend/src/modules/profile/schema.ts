import { z } from 'zod';

export const updateProfileSchema = z.object({
  username: z.string().trim().min(1).max(50).optional(),
  aminoId: z.string().trim().min(1).max(30).optional(),
  avatarUrl: z.string().trim().max(2000).optional(),
  bannerUrl: z.string().trim().max(2000).optional(),
  bio: z.string().trim().max(500).optional(),
});

export const userIdsQuerySchema = z.object({
  ids: z.string().trim().min(1),
});

export const aminoIdAvailableQuerySchema = z.object({
  aminoId: z.string().trim().min(1),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
