import { and, eq, sql } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { chatBans, chatMembers, chats } from '../../db/schema/chat.js';
import { communityMemberships } from '../../db/schema/communities.js';
import { forbidden, notFound } from '../../lib/errors.js';

async function getActiveBanInternal(chatId: string, userId: string) {
  const [row] = await db
    .select()
    .from(chatBans)
    .where(and(eq(chatBans.chatId, chatId), eq(chatBans.userId, userId)))
    .limit(1);
  if (!row || row.bannedUntil <= Date.now()) return null;
  return row;
}

/**
 * انضمام idempotent — يطابق chatService.joinChat. شرطان يفرضهما الخادم
 * فعلياً (كانا قاعدتي أمان Firestore منفصلتين، القسمان ٨/١٠.٥ بـsecurity-spec.md):
 * عضوية المنتدى الأم، وعدم وجود حظر نشط على هذه الدردشة تحديداً.
 */
export async function joinChat(chatId: string, userId: string): Promise<void> {
  const [chat] = await db.select().from(chats).where(eq(chats.id, chatId)).limit(1);
  if (!chat) {
    throw notFound('chat/not-found', 'Chat not found');
  }

  const [communityMembership] = await db
    .select({ userId: communityMemberships.userId })
    .from(communityMemberships)
    .where(and(eq(communityMemberships.userId, userId), eq(communityMemberships.communityId, chat.communityId)))
    .limit(1);
  if (!communityMembership) {
    throw forbidden('chat/not-a-community-member', 'You must be a member of this community');
  }

  const activeBan = await getActiveBanInternal(chatId, userId);
  if (activeBan) {
    throw forbidden('chat/banned', 'You are banned from this chat');
  }

  await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ userId: chatMembers.userId })
      .from(chatMembers)
      .where(and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, userId)))
      .limit(1);
    if (existing) return; // idempotent

    await tx.insert(chatMembers).values({ chatId, userId, joinedAt: Date.now() });
    await tx.update(chats).set({ membersCount: sql`${chats.membersCount} + 1` }).where(eq(chats.id, chatId));
  });
}

/** مغادرة idempotent — يطابق chatService.leaveChat. */
export async function leaveChat(chatId: string, userId: string): Promise<void> {
  await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ userId: chatMembers.userId })
      .from(chatMembers)
      .where(and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, userId)))
      .limit(1);
    if (!existing) return; // idempotent

    await tx.delete(chatMembers).where(and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, userId)));
    await tx
      .update(chats)
      .set({ membersCount: sql`GREATEST(${chats.membersCount} - 1, 0)` })
      .where(eq(chats.id, chatId));
  });
}
