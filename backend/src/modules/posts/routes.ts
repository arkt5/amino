import type { FastifyInstance } from 'fastify';
import { authenticate } from '../auth/middleware.js';
import { badRequest, notFound } from '../../lib/errors.js';
import { addComment, deleteComment, getCommentsPage } from './comments.js';
import {
  getMyPostStates,
  getPostLikers,
  getSavedPostsPage,
  likePost,
  savePost,
  unlikePost,
  unsavePost,
  votePoll,
} from './interactions.js';
import {
  addCommentSchema,
  createPostSchema,
  cursorQuerySchema,
  memberPostsParamsSchema,
  memberPostsQuerySchema,
  myPostStatesQuerySchema,
  postLikersQuerySchema,
  postsPageQuerySchema,
  votePollSchema,
} from './schema.js';
import { createPost, deletePost, getMemberPostsPage, getPost, getPostsPage } from './service.js';

export async function postsRoutes(app: FastifyInstance): Promise<void> {
  app.post('/communities/:communityId/posts', { preHandler: authenticate }, async (request, reply) => {
    const { communityId } = request.params as { communityId: string };
    const parsed = createPostSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('posts/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const post = await createPost(communityId, request.user!.uid, parsed.data);
    reply.status(201);
    return { post };
  });

  app.get('/communities/:communityId/posts', async (request) => {
    const { communityId } = request.params as { communityId: string };
    const parsed = postsPageQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      throw badRequest('posts/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const { mode, cursorCreatedAt, cursorLikesCount, pageSize } = parsed.data;
    const cursor = cursorCreatedAt !== undefined ? { createdAt: cursorCreatedAt, likesCount: cursorLikesCount } : null;
    const page = await getPostsPage(communityId, mode, cursor, pageSize);
    return page;
  });

  app.get('/communities/:communityId/members/:userId/posts', async (request) => {
    const paramsParsed = memberPostsParamsSchema.safeParse(request.params);
    if (!paramsParsed.success) {
      throw badRequest('posts/invalid-input', paramsParsed.error.issues[0]?.message ?? 'Invalid params');
    }
    const queryParsed = memberPostsQuerySchema.safeParse(request.query);
    if (!queryParsed.success) {
      throw badRequest('posts/invalid-input', queryParsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const { communityId, userId } = paramsParsed.data;
    const { cursor, pageSize } = queryParsed.data;
    const page = await getMemberPostsPage(communityId, userId, cursor ?? null, pageSize);
    return page;
  });

  app.get('/posts/:postId', async (request) => {
    const { postId } = request.params as { postId: string };
    const post = await getPost(postId);
    if (!post) {
      throw notFound('posts/not-found', 'Post not found');
    }
    return { post };
  });

  app.delete('/posts/:postId', { preHandler: authenticate }, async (request) => {
    const { postId } = request.params as { postId: string };
    await deletePost(postId, request.user!.uid);
    return { ok: true };
  });

  app.post('/posts/:postId/like', { preHandler: authenticate }, async (request) => {
    const { postId } = request.params as { postId: string };
    await likePost(postId, request.user!.uid);
    return { ok: true };
  });

  app.post('/posts/:postId/unlike', { preHandler: authenticate }, async (request) => {
    const { postId } = request.params as { postId: string };
    await unlikePost(postId, request.user!.uid);
    return { ok: true };
  });

  app.get('/posts/:postId/likers', async (request) => {
    const { postId } = request.params as { postId: string };
    const parsed = postLikersQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      throw badRequest('posts/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const userIds = await getPostLikers(postId, parsed.data.max);
    return { userIds };
  });

  app.post('/posts/:postId/save', { preHandler: authenticate }, async (request) => {
    const { postId } = request.params as { postId: string };
    await savePost(postId, request.user!.uid);
    return { ok: true };
  });

  app.post('/posts/:postId/unsave', { preHandler: authenticate }, async (request) => {
    const { postId } = request.params as { postId: string };
    await unsavePost(postId, request.user!.uid);
    return { ok: true };
  });

  app.get('/me/post-states', { preHandler: authenticate }, async (request) => {
    const parsed = myPostStatesQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      throw badRequest('posts/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const postIds = parsed.data.postIds.split(',').filter(Boolean);
    const pollPostIds = parsed.data.pollPostIds ? parsed.data.pollPostIds.split(',').filter(Boolean) : [];
    const states = await getMyPostStates(request.user!.uid, postIds, pollPostIds);
    return states;
  });

  app.post('/posts/:postId/vote', { preHandler: authenticate }, async (request) => {
    const { postId } = request.params as { postId: string };
    const parsed = votePollSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('posts/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    await votePoll(postId, request.user!.uid, parsed.data.optionId);
    return { ok: true };
  });

  app.get('/communities/:communityId/saved-posts', { preHandler: authenticate }, async (request) => {
    const { communityId } = request.params as { communityId: string };
    const parsed = cursorQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      throw badRequest('posts/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const page = await getSavedPostsPage(communityId, request.user!.uid, parsed.data.cursor ?? null, parsed.data.pageSize);
    return page;
  });

  app.get('/posts/:postId/comments', async (request) => {
    const { postId } = request.params as { postId: string };
    const parsed = cursorQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      throw badRequest('posts/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const page = await getCommentsPage(postId, parsed.data.cursor ?? null, parsed.data.pageSize);
    return page;
  });

  app.post('/posts/:postId/comments', { preHandler: authenticate }, async (request, reply) => {
    const { postId } = request.params as { postId: string };
    const parsed = addCommentSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('posts/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const comment = await addComment(postId, request.user!.uid, parsed.data.text);
    reply.status(201);
    return { comment };
  });

  app.delete('/posts/:postId/comments/:commentId', { preHandler: authenticate }, async (request) => {
    const { postId, commentId } = request.params as { postId: string; commentId: string };
    await deleteComment(postId, commentId, request.user!.uid);
    return { ok: true };
  });
}
