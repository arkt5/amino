import { and, desc, eq, lt, or } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { communityMemberships, communityMemberWallComments } from '../../db/schema/communities.js';
import { badRequest, forbidden, notFound } from '../../lib/errors.js';
import { generateId } from '../../lib/ids.js';

export interface WallCommentResponse {
  id: string;
  communityId: string;
  profileUserId: string;
  authorId: string;
  text: string;
  createdAt: number;
}

type WallCommentRow = typeof communityMemberWallComments.$inferSelect;

function toWallCommentResponse(row: WallCommentRow): WallCommentResponse {
  return {
    id: row.id,
    communityId: row.communityId,
    profileUserId: row.profileUserId,
    authorId: row.authorId,
    text: row.text,
    createdAt: row.createdAt,
  };
}

export interface WallCommentsPageResult {
  comments: WallCommentResponse[];
  nextCursor: string | null;
}

export function parseCompoundCursor(rawCursor?: string | number | null): { createdAt: number; id?: string } | null {
  if (rawCursor === undefined || rawCursor === null) return null;
  const str = String(rawCursor).trim();
  if (!str) return null;

  const underscoreIndex = str.indexOf('_');
  if (underscoreIndex === -1) {
    if (!/^\d+$/.test(str)) {
      throw badRequest('communities/invalid-input', 'Invalid cursor format');
    }
    const num = Number(str);
    if (!Number.isSafeInteger(num) || num <= 0) {
      throw badRequest('communities/invalid-input', 'Invalid cursor format');
    }
    return { createdAt: num };
  }

  const tsPart = str.slice(0, underscoreIndex);
  const idPart = str.slice(underscoreIndex + 1);

  if (!/^\d+$/.test(tsPart)) {
    throw badRequest('communities/invalid-input', 'Invalid cursor format');
  }
  const ts = Number(tsPart);
  if (!Number.isSafeInteger(ts) || ts <= 0) {
    throw badRequest('communities/invalid-input', 'Invalid cursor format');
  }

  if (!idPart || idPart.trim().length === 0 || /\s/.test(idPart) || idPart.length > 128) {
    throw badRequest('communities/invalid-input', 'Invalid cursor format');
  }

  return { createdAt: ts, id: idPart };
}

/** يجلب تعليقات حائط بروفايل عضو المنتدى بـ cursor-based pagination مرتبة تنازلياً بـ (createdAt, id) لمنع تفويت السجلات المتساوية بالوقت. */
export async function getWallCommentsPage(
  communityId: string,
  profileUserId: string,
  rawCursor: string | number | null,
  pageSize = 20,
): Promise<WallCommentsPageResult> {
  const cursor = parseCompoundCursor(rawCursor);
  const baseCondition = and(
    eq(communityMemberWallComments.communityId, communityId),
    eq(communityMemberWallComments.profileUserId, profileUserId),
  );

  let condition = baseCondition;
  if (cursor) {
    if (cursor.id) {
      condition = and(
        baseCondition,
        or(
          lt(communityMemberWallComments.createdAt, cursor.createdAt),
          and(
            eq(communityMemberWallComments.createdAt, cursor.createdAt),
            lt(communityMemberWallComments.id, cursor.id),
          ),
        ),
      )!;
    } else {
      condition = and(baseCondition, lt(communityMemberWallComments.createdAt, cursor.createdAt))!;
    }
  }

  const rows = await db
    .select()
    .from(communityMemberWallComments)
    .where(condition)
    .orderBy(desc(communityMemberWallComments.createdAt), desc(communityMemberWallComments.id))
    .limit(pageSize);

  const last = rows[rows.length - 1];
  const nextCursor = rows.length === pageSize && last ? `${last.createdAt}_${last.id}` : null;

  return {
    comments: rows.map(toWallCommentResponse),
    nextCursor,
  };
}

/** يضيف تعليقاً على حائط بروفايل عضو المنتدى — يشترط عضوية الكاتب وصاحب البروفايل بالمنتدى. */
export async function addWallComment(
  communityId: string,
  profileUserId: string,
  authorId: string,
  text: string,
): Promise<WallCommentResponse> {
  const [authorMembership] = await db
    .select({ userId: communityMemberships.userId })
    .from(communityMemberships)
    .where(and(eq(communityMemberships.userId, authorId), eq(communityMemberships.communityId, communityId)))
    .limit(1);

  if (!authorMembership) {
    throw forbidden('communities/not-a-community-member', 'You must be a member of this community to comment on member walls');
  }

  const [profileMembership] = await db
    .select({ userId: communityMemberships.userId })
    .from(communityMemberships)
    .where(and(eq(communityMemberships.userId, profileUserId), eq(communityMemberships.communityId, communityId)))
    .limit(1);

  if (!profileMembership) {
    throw notFound('communities/member-not-found', 'Community member profile not found');
  }

  const id = generateId();
  const now = Date.now();

  const [row] = await db
    .insert(communityMemberWallComments)
    .values({
      id,
      communityId,
      profileUserId,
      authorId,
      text,
      createdAt: now,
    })
    .returning();

  return toWallCommentResponse(row);
}

/** يحذف تعليق الحائط — حصراً لصاحب التعليق نفسه أو لصاحب البروفايل. */
export async function deleteWallComment(
  communityId: string,
  profileUserId: string,
  commentId: string,
  requesterUserId: string,
): Promise<void> {
  const [comment] = await db
    .select()
    .from(communityMemberWallComments)
    .where(
      and(
        eq(communityMemberWallComments.id, commentId),
        eq(communityMemberWallComments.communityId, communityId),
        eq(communityMemberWallComments.profileUserId, profileUserId),
      ),
    )
    .limit(1);

  if (!comment) {
    throw notFound('communities/comment-not-found', 'Wall comment not found');
  }

  if (comment.authorId !== requesterUserId && comment.profileUserId !== requesterUserId) {
    throw forbidden(
      'communities/not-authorized',
      'Only the comment author or the profile owner can delete this wall comment',
    );
  }

  await db.delete(communityMemberWallComments).where(eq(communityMemberWallComments.id, commentId));
}
