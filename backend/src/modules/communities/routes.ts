import type { FastifyInstance } from 'fastify';
import { authenticate } from '../auth/middleware.js';
import { badRequest, notFound } from '../../lib/errors.js';
import { openSseStream } from '../../realtime/stream.js';
import { getChannel } from '../../realtime/channel.js';
import {
  checkIsFollowingCommunityMember,
  followCommunityMember,
  getCommunityFollowersIds,
  getCommunityFollowingIds,
  unfollowCommunityMember,
} from './follow.js';
import { getCommunityLeaders, getMembersPage, getNewMembers } from './members.js';
import { getMembership, joinCommunity, kickMember, leaveCommunity, userCommunitiesChannelKey } from './membership.js';
import { listMyCommunities } from './myCommunities.js';
import { updateCommunityProfile } from './profile.js';
import {
  addWallCommentSchema,
  communityProfileUpdateSchema,
  createCommunitySchema,
  followIdsQuerySchema,
  membersPageQuerySchema,
  newMembersQuerySchema,
  searchCommunitiesSchema,
  wallCommentParamsSchema,
  wallParamsSchema,
  wallQuerySchema,
} from './schema.js';
import { createCommunity, getCommunityById, listCommunities, searchCommunities } from './service.js';
import { addWallComment, deleteWallComment, getWallCommentsPage } from './wall.js';


export async function communitiesRoutes(app: FastifyInstance): Promise<void> {
  app.post('/communities', { preHandler: authenticate }, async (request, reply) => {
    const parsed = createCommunitySchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('communities/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const community = await createCommunity(request.user!.uid, parsed.data);
    reply.status(201);
    return { community };
  });

  app.get('/communities', async () => {
    const items = await listCommunities();
    return { communities: items };
  });

  app.get('/communities/search', async (request) => {
    const parsed = searchCommunitiesSchema.safeParse(request.query);
    if (!parsed.success) {
      throw badRequest('communities/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const items = await searchCommunities(parsed.data.q);
    return { communities: items };
  });

  app.get('/communities/:id', async (request) => {
    const { id } = request.params as { id: string };
    const community = await getCommunityById(id);
    if (!community) {
      throw notFound('communities/not-found', 'Community not found');
    }
    return { community };
  });

  app.get('/communities/:id/membership', { preHandler: authenticate }, async (request) => {
    const { id } = request.params as { id: string };
    const membership = await getMembership(request.user!.uid, id);
    return { membership };
  });

  app.post('/communities/:id/join', { preHandler: authenticate }, async (request) => {
    const { id } = request.params as { id: string };
    await joinCommunity(request.user!.uid, id);
    return { ok: true };
  });

  app.post('/communities/:id/leave', { preHandler: authenticate }, async (request) => {
    const { id } = request.params as { id: string };
    await leaveCommunity(request.user!.uid, id);
    return { ok: true };
  });

  app.post('/communities/:id/members/:userId/kick', { preHandler: authenticate }, async (request) => {
    const { id, userId } = request.params as { id: string; userId: string };
    await kickMember(request.user!.uid, id, userId);
    return { ok: true };
  });

  app.patch('/communities/:id/profile', { preHandler: authenticate }, async (request) => {
    const { id } = request.params as { id: string };
    const parsed = communityProfileUpdateSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('communities/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    await updateCommunityProfile(request.user!.uid, id, parsed.data);
    return { ok: true };
  });

  app.get('/communities/:id/members/leaders', async (request) => {
    const { id } = request.params as { id: string };
    const leaders = await getCommunityLeaders(id);
    return { leaders };
  });

  app.get('/communities/:id/members/new', async (request) => {
    const { id } = request.params as { id: string };
    const parsed = newMembersQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      throw badRequest('communities/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const members = await getNewMembers(id, parsed.data.pageSize);
    return { members };
  });

  app.get('/communities/:id/members', async (request) => {
    const { id } = request.params as { id: string };
    const parsed = membersPageQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      throw badRequest('communities/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const page = await getMembersPage(id, parsed.data.cursor ?? null, parsed.data.pageSize);
    return page;
  });

  app.post('/communities/:id/members/:userId/follow', { preHandler: authenticate }, async (request) => {
    const { id, userId } = request.params as { id: string; userId: string };
    await followCommunityMember(id, request.user!.uid, userId);
    return { ok: true };
  });

  app.post('/communities/:id/members/:userId/unfollow', { preHandler: authenticate }, async (request) => {
    const { id, userId } = request.params as { id: string; userId: string };
    await unfollowCommunityMember(id, request.user!.uid, userId);
    return { ok: true };
  });

  app.get('/communities/:id/members/:userId/is-following', { preHandler: authenticate }, async (request) => {
    const { id, userId } = request.params as { id: string; userId: string };
    const isFollowing = await checkIsFollowingCommunityMember(id, request.user!.uid, userId);
    return { isFollowing };
  });

  // بطاقة عضوية علنية لمستخدم آخر (صفحة بروفايل العضو داخل المنتدى) —
  // تختلف عن GET /communities/:id/membership الموجودة (تلك للمستخدم
  // الموثَّق نفسه حصراً). xp/level/nickname/bio معلومات علنية أصلاً.
  app.get('/communities/:id/members/:userId/membership', async (request) => {
    const { id, userId } = request.params as { id: string; userId: string };
    const membership = await getMembership(userId, id);
    return { membership };
  });

  app.get('/communities/:id/members/:userId/following', async (request) => {
    const { id, userId } = request.params as { id: string; userId: string };
    const parsed = followIdsQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      throw badRequest('communities/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const userIds = await getCommunityFollowingIds(userId, id, parsed.data.limit);
    return { userIds };
  });

  app.get('/communities/:id/members/:userId/followers', async (request) => {
    const { id, userId } = request.params as { id: string; userId: string };
    const parsed = followIdsQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      throw badRequest('communities/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const userIds = await getCommunityFollowersIds(userId, id, parsed.data.limit);
    return { userIds };
  });

  app.get('/communities/:id/members/:userId/wall', async (request) => {
    const paramsParsed = wallParamsSchema.safeParse(request.params);
    if (!paramsParsed.success) {
      throw badRequest('communities/invalid-input', paramsParsed.error.issues[0]?.message ?? 'Invalid params');
    }
    const queryParsed = wallQuerySchema.safeParse(request.query);
    if (!queryParsed.success) {
      throw badRequest('communities/invalid-input', queryParsed.error.issues[0]?.message ?? 'Invalid query');
    }
    const communityId = (paramsParsed.data.id ?? paramsParsed.data.communityId)!;
    const page = await getWallCommentsPage(communityId, paramsParsed.data.userId, queryParsed.data.cursor ?? null, queryParsed.data.pageSize);
    return page;
  });

  app.post('/communities/:id/members/:userId/wall', { preHandler: authenticate }, async (request, reply) => {
    const paramsParsed = wallParamsSchema.safeParse(request.params);
    if (!paramsParsed.success) {
      throw badRequest('communities/invalid-input', paramsParsed.error.issues[0]?.message ?? 'Invalid params');
    }
    const bodyParsed = addWallCommentSchema.safeParse(request.body);
    if (!bodyParsed.success) {
      throw badRequest('communities/invalid-input', bodyParsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const communityId = (paramsParsed.data.id ?? paramsParsed.data.communityId)!;
    const comment = await addWallComment(communityId, paramsParsed.data.userId, request.user!.uid, bodyParsed.data.text);
    reply.status(201);
    return { comment };
  });

  app.delete('/communities/:id/members/:userId/wall/:commentId', { preHandler: authenticate }, async (request) => {
    const paramsParsed = wallCommentParamsSchema.safeParse(request.params);
    if (!paramsParsed.success) {
      throw badRequest('communities/invalid-input', paramsParsed.error.issues[0]?.message ?? 'Invalid params');
    }
    const communityId = (paramsParsed.data.id ?? paramsParsed.data.communityId)!;
    await deleteWallComment(communityId, paramsParsed.data.userId, paramsParsed.data.commentId, request.user!.uid);
    return { ok: true };
  });

  app.get('/me/communities', { preHandler: authenticate }, async (request) => {
    const entries = await listMyCommunities(request.user!.uid);
    return { communities: entries };
  });

  // يستبدل communitiesService.listenToUserCommunities (onSnapshot) — الحالة
  // الكاملة عند الاتصال، ثم إشارة "تغيّر شيء" فقط بعد كل انضمام/مغادرة/طرد
  // (membership.ts). العميل يُعيد جلب GET /me/communities عند استلام الحدث،
  // لا دلتا محسوبة بالخادم — مطابق للتصميم المعتمَد بالتقرير الأصلي.
  app.get('/me/communities/stream', { preHandler: authenticate }, async (request, reply) => {
    const userId = request.user!.uid;
    const send = openSseStream(request, reply);
    send('initial', await listMyCommunities(userId));
    const unsubscribe = getChannel(userCommunitiesChannelKey(userId)).subscribe(send);
    request.raw.on('close', unsubscribe);
  });
}
