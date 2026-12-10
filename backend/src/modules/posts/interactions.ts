import { and, desc, eq, inArray, lt, sql } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { postLikes, postPollVotes, postSaves, posts } from '../../db/schema/posts.js';
import { badRequest, notFound } from '../../lib/errors.js';
import { assertCommunityMember, toPostResponse, type PostResponse } from './service.js';

/**
 * الترابط الثنائي-الاتجاه بين العلامة والعدّاد (getAfter مقابل get، الفحص
 * الذي أضافته مراجعة الأمان الأصلية بعد ثغرة تضخيم/تخفيض عدّاد حقيقية —
 * security-spec.md قسم ١١) غير لازم هنا: الخادم هو الطرف الموثوق الوحيد،
 * لا مسار للعميل ليكتب likesCount مباشرة بمعزل عن marker حقيقي — كل تحديث
 * للعدّاد يحدث بنفس المعاملة التي تكتب/تحذف marker بالضبط، فذرّية SQL وحدها
 * كافية؛ لا حاجة لإعادة تطبيق منطق فحص "صافي الأثر" الخاص بقواعد Firestore
 * الإعلانية.
 */
export async function likePost(postId: string, userId: string): Promise<void> {
  const [post] = await db
    .select({ id: posts.id, communityId: posts.communityId })
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);
  if (!post) {
    throw notFound('posts/not-found', 'Post not found');
  }
  await assertCommunityMember(userId, post.communityId);

  await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ postId: postLikes.postId })
      .from(postLikes)
      .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)))
      .limit(1);
    if (existing) return; // idempotent

    await tx.insert(postLikes).values({ postId, userId, likedAt: Date.now() });
    await tx.update(posts).set({ likesCount: sql`${posts.likesCount} + 1` }).where(eq(posts.id, postId));
  });
}

export async function unlikePost(postId: string, userId: string): Promise<void> {
  await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ postId: postLikes.postId })
      .from(postLikes)
      .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)))
      .limit(1);
    if (!existing) return; // idempotent

    await tx.delete(postLikes).where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)));
    await tx
      .update(posts)
      .set({ likesCount: sql`GREATEST(${posts.likesCount} - 1, 0)` })
      .where(eq(posts.id, postId));
  });
}

/** يطابق postService.getPostLikers — عيّنة غير مرتَّبة بحد أقصى، لا "من أعجبه" الكامل. */
export async function getPostLikers(postId: string, max = 10): Promise<string[]> {
  const rows = await db.select({ userId: postLikes.userId }).from(postLikes).where(eq(postLikes.postId, postId)).limit(max);
  return rows.map((r) => r.userId);
}

export async function savePost(postId: string, userId: string): Promise<void> {
  const [post] = await db
    .select({ id: posts.id, communityId: posts.communityId })
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);
  if (!post) {
    throw notFound('posts/not-found', 'Post not found');
  }
  await assertCommunityMember(userId, post.communityId);
  await db
    .insert(postSaves)
    .values({ postId, userId, savedAt: Date.now() })
    .onConflictDoNothing({ target: [postSaves.postId, postSaves.userId] });
}

export async function unsavePost(postId: string, userId: string): Promise<void> {
  await db.delete(postSaves).where(and(eq(postSaves.postId, postId), eq(postSaves.userId, userId)));
}

export interface MyPostStates {
  likedIds: string[];
  savedIds: string[];
  votes: Record<string, string>;
}

/** يطابق postService.getMyPostStates — فحص حالة المستخدم لمجموعة منشورات بثلاثة استعلامات مجمَّعة، لا حلقة لكل منشورة. */
export async function getMyPostStates(userId: string, postIds: string[], pollPostIds: string[]): Promise<MyPostStates> {
  if (postIds.length === 0 && pollPostIds.length === 0) {
    return { likedIds: [], savedIds: [], votes: {} };
  }

  const [liked, saved, votes] = await Promise.all([
    postIds.length
      ? db
          .select({ postId: postLikes.postId })
          .from(postLikes)
          .where(and(eq(postLikes.userId, userId), inArray(postLikes.postId, postIds)))
      : Promise.resolve([]),
    postIds.length
      ? db
          .select({ postId: postSaves.postId })
          .from(postSaves)
          .where(and(eq(postSaves.userId, userId), inArray(postSaves.postId, postIds)))
      : Promise.resolve([]),
    pollPostIds.length
      ? db
          .select({ postId: postPollVotes.postId, optionId: postPollVotes.optionId })
          .from(postPollVotes)
          .where(and(eq(postPollVotes.userId, userId), inArray(postPollVotes.postId, pollPostIds)))
      : Promise.resolve([]),
  ]);

  return {
    likedIds: liked.map((r) => r.postId),
    savedIds: saved.map((r) => r.postId),
    votes: Object.fromEntries(votes.map((r) => [r.postId, r.optionId])),
  };
}

/** يطابق postService.votePoll — علامة (معرّفها = postId فيستحيل صوت ثانٍ) + عدّاد الخيار + الإجمالي. */
export async function votePoll(postId: string, userId: string, optionId: string): Promise<void> {
  await db.transaction(async (tx) => {
    // SELECT ... FOR UPDATE — يقفل صف المنشورة طوال المعاملة، يمنع سباقاً
    // حقيقياً بين صوتين متزامنين يقرآن نفس optionVotes قبل أن يكتب أيّهما
    // (كائن JS عادي يُكتب هنا، لا SQL خام هشّ لتعديل مسار JSONB جزئي).
    const [post] = await tx.select().from(posts).where(eq(posts.id, postId)).for('update').limit(1);
    if (!post) {
      throw notFound('posts/not-found', 'Post not found');
    }
    if (post.type !== 'poll') {
      throw badRequest('posts/not-a-poll', 'This post is not a poll');
    }
    if (post.endsAt === null || post.endsAt <= Date.now()) {
      throw badRequest('posts/poll-closed', 'This poll has ended');
    }
    await assertCommunityMember(userId, post.communityId);
    if (
      !Object.hasOwn(post.optionVotes, optionId)
      || !post.options.some((option) => option.id === optionId)
    ) {
      throw badRequest('posts/invalid-option', 'Invalid poll option');
    }

    const [existing] = await tx
      .select({ postId: postPollVotes.postId })
      .from(postPollVotes)
      .where(and(eq(postPollVotes.postId, postId), eq(postPollVotes.userId, userId)))
      .limit(1);
    if (existing) {
      throw badRequest('posts/already-voted', 'You already voted on this poll');
    }

    await tx.insert(postPollVotes).values({ postId, userId, optionId, votedAt: Date.now() });
    await tx
      .update(posts)
      .set({
        optionVotes: { ...post.optionVotes, [optionId]: (post.optionVotes[optionId] ?? 0) + 1 },
        votesTotal: post.votesTotal + 1,
      })
      .where(eq(posts.id, postId));
  });
}

export interface SavedPostsPageResult {
  posts: PostResponse[];
  nextCursor: number | null;
}

/**
 * يطابق postService.getSavedPostsPage — محصور بمنتدى واحد كالأصل (كانت
 * savedPosts فرعية تحت عضوية المنتدى بفيرستور). post_saves لا يحمل عمود
 * community_id مكرَّراً — منشورة بطبيعتها تنتمي لمنتدى واحد (posts.community_id)،
 * فالفلترة عبر JOIN مباشر بدل تخزين مكرَّر.
 *
 * منشورات محذوفة تُستبعَد تلقائياً (JOIN عادي، لا فلترة يدوية بعد جلب
 * "مفقود"): onDelete:'cascade' على post_saves.post_id (الدفعة ٢) يحذف
 * علامة الحفظ فعلياً لحظة حذف المنشورة، فلا يتيمة تحتاج تصفية أصلاً —
 * تحسين حقيقي على "التجاهل الصامت" الأصلي.
 */
export async function getSavedPostsPage(
  communityId: string,
  userId: string,
  cursor: number | null,
  pageSize = 20,
): Promise<SavedPostsPageResult> {
  const base = and(eq(postSaves.userId, userId), eq(posts.communityId, communityId));
  const condition = cursor !== null ? and(base, lt(postSaves.savedAt, cursor)) : base;

  const rows = await db
    .select({ post: posts, savedAt: postSaves.savedAt })
    .from(postSaves)
    .innerJoin(posts, eq(postSaves.postId, posts.id))
    .where(condition)
    .orderBy(desc(postSaves.savedAt))
    .limit(pageSize);

  const last = rows[rows.length - 1];
  return {
    posts: rows.map((r) => toPostResponse(r.post)),
    nextCursor: rows.length === pageSize && last ? last.savedAt : null,
  };
}
