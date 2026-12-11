import { and, desc, eq, lt, sql } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { comments, posts } from '../../db/schema/posts.js';
import { communityMemberships } from '../../db/schema/communities.js';
import { forbidden, notFound } from '../../lib/errors.js';
import { generateId } from '../../lib/ids.js';
import { getUserRole } from '../communities/membership.js';

export interface CommentResponse {
  id: string;
  postId: string;
  authorId: string;
  text: string;
  createdAt: number;
}

type CommentRow = typeof comments.$inferSelect;

function toCommentResponse(row: CommentRow): CommentResponse {
  return { id: row.id, postId: row.postId, authorId: row.authorId, text: row.text, createdAt: row.createdAt };
}

export interface CommentsPageResult {
  comments: CommentResponse[];
  nextCursor: number | null;
}

export async function getCommentsPage(postId: string, cursor: number | null, pageSize = 20): Promise<CommentsPageResult> {
  const condition = cursor !== null ? and(eq(comments.postId, postId), lt(comments.createdAt, cursor)) : eq(comments.postId, postId);
  const rows = await db.select().from(comments).where(condition).orderBy(desc(comments.createdAt)).limit(pageSize);
  const last = rows[rows.length - 1];
  return {
    comments: rows.map(toCommentResponse),
    nextCursor: rows.length === pageSize && last ? last.createdAt : null,
  };
}

/** يطابق postService.addComment — عضو المنتدى، على منشورة موجودة فعلياً. */
export async function addComment(postId: string, userId: string, text: string): Promise<CommentResponse> {
  const [post] = await db.select({ communityId: posts.communityId }).from(posts).where(eq(posts.id, postId)).limit(1);
  if (!post) {
    throw notFound('posts/not-found', 'Post not found');
  }
  const [membership] = await db
    .select({ userId: communityMemberships.userId })
    .from(communityMemberships)
    .where(and(eq(communityMemberships.userId, userId), eq(communityMemberships.communityId, post.communityId)))
    .limit(1);
  if (!membership) {
    throw forbidden('posts/not-a-community-member', 'You must be a member of this community');
  }

  const id = generateId();
  const now = Date.now();

  const row = await db.transaction(async (tx) => {
    const [comment] = await tx.insert(comments).values({ id, postId, authorId: userId, text, createdAt: now }).returning();
    await tx.update(posts).set({ commentsCount: sql`${posts.commentsCount} + 1` }).where(eq(posts.id, postId));
    return comment;
  });

  return toCommentResponse(row);
}

/** يطابق postService.deleteComment — صاحب التعليق أو قائد المنتدى. */
export async function deleteComment(postId: string, commentId: string, userId: string): Promise<void> {
  const [comment] = await db.select().from(comments).where(eq(comments.id, commentId)).limit(1);
  if (!comment || comment.postId !== postId) {
    throw notFound('posts/comment-not-found', 'Comment not found');
  }

  if (comment.authorId !== userId) {
    const [post] = await db.select({ communityId: posts.communityId }).from(posts).where(eq(posts.id, postId)).limit(1);
    if (!post) {
      throw notFound('posts/not-found', 'Post not found');
    }
    const role = await getUserRole(post.communityId, userId);
    if (role !== 'owner' && role !== 'curator') {
      throw forbidden('posts/not-authorized', 'Only the comment author or a community leader can delete this comment');
    }
  }

  await db.transaction(async (tx) => {
    await tx.delete(comments).where(eq(comments.id, commentId));
    await tx
      .update(posts)
      .set({ commentsCount: sql`GREATEST(${posts.commentsCount} - 1, 0)` })
      .where(eq(posts.id, postId));
  });
}
