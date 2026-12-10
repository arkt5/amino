import { and, asc, eq, gt } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { chatMembers } from '../../db/schema/chat.js';
import { notFound } from '../../lib/errors.js';
import type { UpdateChatMembershipInput } from './schema.js';

export interface ChatMemberResponse {
  uid: string;
  joinedAt: number;
  pinned?: boolean;
  backgroundUrl?: string;
  isCoHost?: boolean;
  coHostInvitePending?: boolean;
}

/** يطابق chatService.getMembership — سجل عضوية المستخدم الحالي فقط، بتفضيلاته الشخصية. */
export async function getMembership(chatId: string, userId: string): Promise<ChatMemberResponse | null> {
  const [row] = await db
    .select()
    .from(chatMembers)
    .where(and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, userId)))
    .limit(1);
  if (!row) return null;

  return {
    uid: row.userId,
    joinedAt: row.joinedAt,
    pinned: row.pinned,
    backgroundUrl: row.backgroundUrl ?? '',
    isCoHost: row.isCoHost,
    coHostInvitePending: row.coHostInvitePending,
  };
}

/** يطابق chatService.updateMembership — pinned/backgroundUrl فقط، لسجل المستخدم نفسه. */
export async function updateMembership(chatId: string, userId: string, updates: UpdateChatMembershipInput): Promise<void> {
  const patch: Partial<typeof chatMembers.$inferInsert> = {};
  if (updates.pinned !== undefined) patch.pinned = updates.pinned;
  if (updates.backgroundUrl !== undefined) patch.backgroundUrl = updates.backgroundUrl;
  if (Object.keys(patch).length === 0) return;

  const result = await db
    .update(chatMembers)
    .set(patch)
    .where(and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, userId)))
    .returning({ userId: chatMembers.userId });

  if (result.length === 0) {
    throw notFound('chat/not-a-member', 'You are not a member of this chat');
  }
}

/** يطابق chatService.getMembersPreview — أول ٨، أقدم انضماماً أولاً، بلا تفضيلات شخصية لغير المالك. */
export async function getMembersPreview(chatId: string, limitCount = 8): Promise<ChatMemberResponse[]> {
  const rows = await db
    .select({ uid: chatMembers.userId, joinedAt: chatMembers.joinedAt, isCoHost: chatMembers.isCoHost })
    .from(chatMembers)
    .where(eq(chatMembers.chatId, chatId))
    .orderBy(asc(chatMembers.joinedAt))
    .limit(limitCount);
  return rows;
}

export interface ChatMembersPageResult {
  members: ChatMemberResponse[];
  nextCursor: number | null;
}

/** يطابق chatService.getMembersPage — ترقيم بمؤشر joinedAt، يُستهلك من نقل الملكية/المضيف المشارك لاحقاً. */
export async function getMembersPage(chatId: string, cursor: number | null, pageSize = 30): Promise<ChatMembersPageResult> {
  const conditions = cursor !== null
    ? and(eq(chatMembers.chatId, chatId), gt(chatMembers.joinedAt, cursor))
    : eq(chatMembers.chatId, chatId);

  const rows = await db
    .select({
      uid: chatMembers.userId,
      joinedAt: chatMembers.joinedAt,
      isCoHost: chatMembers.isCoHost,
      coHostInvitePending: chatMembers.coHostInvitePending,
    })
    .from(chatMembers)
    .where(conditions)
    .orderBy(asc(chatMembers.joinedAt))
    .limit(pageSize);

  const nextCursor = rows.length === pageSize ? rows[rows.length - 1].joinedAt : null;
  return { members: rows, nextCursor };
}
