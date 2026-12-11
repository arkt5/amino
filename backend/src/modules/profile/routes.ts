import type { FastifyInstance } from 'fastify';
import { authenticate } from '../auth/middleware.js';
import { badRequest, notFound } from '../../lib/errors.js';
import {
  checkIsFollowing,
  claimDailyLoginXp,
  followUser,
  getMyProfile,
  getPublicProfile,
  getPublicProfiles,
  getUserFollowersIds,
  getUserFollowingIds,
  isAminoIdTaken,
  unfollowUser,
  updateMyProfile,
} from './service.js';
import { aminoIdAvailableQuerySchema, updateProfileSchema, userIdsQuerySchema } from './schema.js';

export async function profileRoutes(app: FastifyInstance): Promise<void> {
  app.get('/me/profile', { preHandler: authenticate }, async (request) => {
    const profile = await getMyProfile(request.user!.uid);
    return { profile };
  });

  app.patch('/me/profile', { preHandler: authenticate }, async (request) => {
    const parsed = updateProfileSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('profile/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    await updateMyProfile(request.user!.uid, parsed.data);
    return { ok: true };
  });

  app.post('/me/xp/daily-login', { preHandler: authenticate }, async (request) => {
    const result = await claimDailyLoginXp(request.user!.uid);
    return result;
  });

  app.get('/me/profile/amino-id-available', { preHandler: authenticate }, async (request) => {
    const parsed = aminoIdAvailableQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      throw badRequest('profile/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const taken = await isAminoIdTaken(parsed.data.aminoId, request.user!.uid);
    return { taken };
  });

  app.get('/users', async (request) => {
    const parsed = userIdsQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      throw badRequest('profile/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const ids = parsed.data.ids.split(',').filter(Boolean);
    const profiles = await getPublicProfiles(ids);
    return { profiles };
  });

  app.get('/users/:id', async (request) => {
    const { id } = request.params as { id: string };
    const profile = await getPublicProfile(id);
    if (!profile) {
      throw notFound('profile/not-found', 'User not found');
    }
    return { profile };
  });

  app.get('/users/:id/followers', async (request) => {
    const { id } = request.params as { id: string };
    const userIds = await getUserFollowersIds(id);
    return { userIds };
  });

  app.get('/users/:id/following', async (request) => {
    const { id } = request.params as { id: string };
    const userIds = await getUserFollowingIds(id);
    return { userIds };
  });

  app.post('/users/:id/follow', { preHandler: authenticate }, async (request) => {
    const { id } = request.params as { id: string };
    await followUser(request.user!.uid, id);
    return { ok: true };
  });

  app.post('/users/:id/unfollow', { preHandler: authenticate }, async (request) => {
    const { id } = request.params as { id: string };
    await unfollowUser(request.user!.uid, id);
    return { ok: true };
  });

  app.get('/users/:id/is-following', { preHandler: authenticate }, async (request) => {
    const { id } = request.params as { id: string };
    const isFollowing = await checkIsFollowing(request.user!.uid, id);
    return { isFollowing };
  });
}
