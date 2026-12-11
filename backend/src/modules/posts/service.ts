import { and, desc, eq, lt, or } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { communityMemberships } from '../../db/schema/communities.js';
import { posts, type BlogBlockColumn, type PollOptionColumn } from '../../db/schema/posts.js';
import { badRequest, forbidden, notFound } from '../../lib/errors.js';
import { generateId } from '../../lib/ids.js';
import { getUserRole } from '../communities/membership.js';
import type { CreatePostInput } from './schema.js';

const DAY_MS = 24 * 60 * 60 * 1000;

export interface PostResponse {
  id: string;
  communityId: string;
  type: 'image' | 'question' | 'poll' | 'blog';
  authorId: string;
  createdAt: number;
  likesCount: number;
  commentsCount: number;
  title: string;
  description: string;
  imageUrls: string[];
  bgColorKey?: string;
  options: PollOptionColumn[];
  endsAt?: number;
  optionVotes: Record<string, number>;
  votesTotal: number;
  coverUrl?: string;
  blocks: BlogBlockColumn[];
}

export type PostRow = typeof posts.$inferSelect;

export function toPostResponse(row: PostRow): PostResponse {
  return {
    id: row.id,
    communityId: row.communityId,
    type: row.type,
    authorId: row.authorId,
    createdAt: row.createdAt,
    likesCount: row.likesCount,
    commentsCount: row.commentsCount,
    title: row.title,
    description: row.description,
    imageUrls: row.imageUrls,
    ...(row.bgColorKey ? { bgColorKey: row.bgColorKey } : {}),
    options: row.options,
    ...(row.endsAt !== null ? { endsAt: row.endsAt } : {}),
    optionVotes: row.optionVotes,
    votesTotal: row.votesTotal,
    ...(row.coverUrl ? { coverUrl: row.coverUrl } : {}),
    blocks: row.blocks,
  };
}

export async function assertCommunityMember(userId: string, communityId: string): Promise<void> {
  const [row] = await db
    .select({ userId: communityMemberships.userId })
    .from(communityMemberships)
    .where(and(eq(communityMemberships.userId, userId), eq(communityMemberships.communityId, communityId)))
    .limit(1);
  if (!row) {
    throw forbidden('posts/not-a-community-member', 'You must be a member of this community');
  }
}

/**
 * يطابق postService.createPost. قيد Firestore "createdAt ضمن ±١٠ دقائق من
 * request.time" (security-spec.md قسم ١١) كان يتحقق من قيمة يرسلها العميل —
 * هنا الخادم يحسب createdAt بنفسه دائماً (Date.now())، فلا قيمة عميل تحتاج
 * تحققاً أصلاً؛ القيد مستوفى بنيوياً لا بفحص صريح.
 */
export async function createPost(communityId: string, userId: string, input: CreatePostInput): Promise<PostResponse> {
  await assertCommunityMember(userId, communityId);

  const id = generateId();
  const now = Date.now();

  const base = { id, communityId, authorId: userId, title: input.title, type: input.type, createdAt: now };

  let row: PostRow;
  switch (input.type) {
    case 'image': {
      [row] = await db.insert(posts).values({ ...base, imageUrls: input.imageUrls }).returning();
      break;
    }
    case 'question': {
      [row] = await db
        .insert(posts)
        .values({
          ...base,
          description: input.description,
          imageUrls: input.imageUrls,
          ...(input.bgColorKey ? { bgColorKey: input.bgColorKey } : {}),
        })
        .returning();
      break;
    }
    case 'poll': {
      const optionVotes = Object.fromEntries(input.options.map((o) => [o.id, 0]));
      [row] = await db
        .insert(posts)
        .values({
          ...base,
          description: input.description,
          options: input.options,
          endsAt: now + input.durationDays * DAY_MS,
          optionVotes,
          votesTotal: 0,
        })
        .returning();
      break;
    }
    case 'blog': {
      [row] = await db
        .insert(posts)
        .values({ ...base, ...(input.coverUrl ? { coverUrl: input.coverUrl } : {}), blocks: input.blocks })
        .returning();
      break;
    }
  }

  return toPostResponse(row);
}

export async function getPost(postId: string): Promise<PostResponse | null> {
  const [row] = await db.select().from(posts).where(eq(posts.id, postId)).limit(1);
  return row ? toPostResponse(row) : null;
}

export interface PostsCursor {
  createdAt: number;
  likesCount?: number;
}

export interface PostsPageResult {
  posts: PostResponse[];
  nextCursor: PostsCursor | null;
}

/** يطابق postService.getPostsPage — 'latest' بالأحدث، 'featured' بالأكثر إعجاباً ثم الأحدث. */
export async function getPostsPage(
  communityId: string,
  mode: 'latest' | 'featured',
  cursor: PostsCursor | null,
  pageSize = 20,
): Promise<PostsPageResult> {
  let condition = eq(posts.communityId, communityId);

  if (cursor) {
    if (mode === 'featured') {
      const likesCursor = cursor.likesCount ?? 0;
      condition = and(
        condition,
        or(
          lt(posts.likesCount, likesCursor),
          and(eq(posts.likesCount, likesCursor), lt(posts.createdAt, cursor.createdAt)),
        ),
      )!;
    } else {
      condition = and(condition, lt(posts.createdAt, cursor.createdAt))!;
    }
  }

  const orderBy = mode === 'featured' ? [desc(posts.likesCount), desc(posts.createdAt)] : [desc(posts.createdAt)];
  const rows = await db.select().from(posts).where(condition).orderBy(...orderBy).limit(pageSize);

  const last = rows[rows.length - 1];
  const nextCursor: PostsCursor | null =
    rows.length === pageSize && last
      ? { createdAt: last.createdAt, ...(mode === 'featured' ? { likesCount: last.likesCount } : {}) }
      : null;

  return { posts: rows.map(toPostResponse), nextCursor };
}

/** يطابق postService.deletePost — صاحب المنشورة أو قائد المنتدى. */
export async function deletePost(postId: string, userId: string): Promise<void> {
  const [row] = await db.select().from(posts).where(eq(posts.id, postId)).limit(1);
  if (!row) {
    throw notFound('posts/not-found', 'Post not found');
  }
  if (row.authorId !== userId) {
    const role = await getUserRole(row.communityId, userId);
    if (role !== 'owner' && role !== 'curator') {
      throw forbidden('posts/not-authorized', 'Only the author or a community leader can delete this post');
    }
  }
  await db.delete(posts).where(eq(posts.id, postId));
}

export interface MemberPostsPageResult {
  posts: PostResponse[];
  nextCursor: string | null;
}

export function parseCompoundCursor(rawCursor?: string | number | null): { createdAt: number; id?: string } | null {
  if (rawCursor === undefined || rawCursor === null) return null;
  const str = String(rawCursor).trim();
  if (!str) return null;

  const underscoreIndex = str.indexOf('_');
  if (underscoreIndex === -1) {
    if (!/^\d+$/.test(str)) {
      throw badRequest('posts/invalid-input', 'Invalid cursor format');
    }
    const num = Number(str);
    if (!Number.isSafeInteger(num) || num <= 0) {
      throw badRequest('posts/invalid-input', 'Invalid cursor format');
    }
    return { createdAt: num };
  }

  const tsPart = str.slice(0, underscoreIndex);
  const idPart = str.slice(underscoreIndex + 1);

  if (!/^\d+$/.test(tsPart)) {
    throw badRequest('posts/invalid-input', 'Invalid cursor format');
  }
  const ts = Number(tsPart);
  if (!Number.isSafeInteger(ts) || ts <= 0) {
    throw badRequest('posts/invalid-input', 'Invalid cursor format');
  }

  if (!idPart || idPart.trim().length === 0 || /\s/.test(idPart) || idPart.length > 128) {
    throw badRequest('posts/invalid-input', 'Invalid cursor format');
  }

  return { createdAt: ts, id: idPart };
}

/** يجلب منشورات عضو محدد داخل منتدى محدد مرتبة بـ (createdAt, id) تنازلياً مع ترقيم الصفحات بمؤشر مركب يمنع تفويت السجلات المتساوية بالوقت. */
export async function getMemberPostsPage(
  communityId: string,
  authorId: string,
  rawCursor: string | number | null,
  pageSize = 20,
): Promise<MemberPostsPageResult> {
  const cursor = parseCompoundCursor(rawCursor);
  let condition = and(eq(posts.communityId, communityId), eq(posts.authorId, authorId));

  if (cursor) {
    if (cursor.id) {
      condition = and(
        condition,
        or(
          lt(posts.createdAt, cursor.createdAt),
          and(eq(posts.createdAt, cursor.createdAt), lt(posts.id, cursor.id)),
        ),
      )!;
    } else {
      condition = and(condition, lt(posts.createdAt, cursor.createdAt))!;
    }
  }

  const rows = await db
    .select()
    .from(posts)
    .where(condition)
    .orderBy(desc(posts.createdAt), desc(posts.id))
    .limit(pageSize);

  const last = rows[rows.length - 1];
  const nextCursor = rows.length === pageSize && last ? `${last.createdAt}_${last.id}` : null;

  return { posts: rows.map(toPostResponse), nextCursor };
}


