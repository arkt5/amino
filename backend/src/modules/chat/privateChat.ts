import { and, eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { chatMembers, chats } from '../../db/schema/chat.js';
import { communityMemberships } from '../../db/schema/communities.js';
import { userFollows, users } from '../../db/schema/users.js';
import { badRequest, forbidden, notFound, unauthorized } from '../../lib/errors.js';
import { generateId } from '../../lib/ids.js';
import { getUserRole } from '../communities/membership.js';
import { joinChat, leaveChat } from './membership.js';
import { deleteMessage, sendMessage, sendSystemMessage } from './messages.js';
import { toChatResponse, type ChatResponse } from './service.js';

/**
 * يطابق chatRequestAllowed بـfirestore.rules (security-spec.md قسم ٨):
 * سياسة الهدف 'all' تسمح دائماً، 'off' تمنع دائماً، 'following' تسمح فقط
 * إن كان **الهدف يتابع الباعث** (لا العكس) — نظام المتابعة العام
 * (user_follows)، لا المحلي بمنتدى. قادة المنتدى (owner/curator) يتجاوزون
 * هذا الشرط كاملاً، يُتحقَّق قبل استدعاء هذه الدالة (قصر دائرة، مطابقاً للأصل).
 */
async function isChatRequestAllowed(targetId: string, requesterId: string): Promise<boolean> {
  const [target] = await db.select({ policy: users.chatRequestPolicy }).from(users).where(eq(users.id, targetId)).limit(1);
  const policy = target?.policy ?? 'all';
  if (policy === 'off') return false;
  if (policy === 'all') return true;

  const [followRow] = await db
    .select({ followerId: userFollows.followerId })
    .from(userFollows)
    .where(and(eq(userFollows.followerId, targetId), eq(userFollows.followedId, requesterId)))
    .limit(1);
  return !!followRow;
}

function privatePair(userIdA: string, userIdB: string): [string, string] {
  return [userIdA, userIdB].sort() as [string, string];
}

/**
 * يطابق chatService.createPrivateChat — يعيد استخدام الدردشة الموجودة إن
 * وُجدت (بحث بزوج participants المرتَّب، بدل معرّف حتمي محسوب بالعميل —
 * قيد UNIQUE الجزئي بجدول chats يمنع التكرار ذرياً، القرار المُعتمَد بالدفعة
 * ٢). الطلب الجديد يبدأ status='pending' دائماً، حتى لو تجاوز الباعث قيد
 * السياسة بصفته قائداً — ذاك القيد يحكم من يقدر يُنشئ لا هل يحتاج الطرف
 * الآخر يقبل.
 */
export async function createPrivateChat(
  communityId: string,
  requesterId: string,
  targetId: string,
  firstMessageText?: string,
): Promise<ChatResponse> {
  if (requesterId === targetId) {
    throw badRequest('chat/cannot-message-self', 'Cannot start a private chat with yourself');
  }

  const [participantA, participantB] = privatePair(requesterId, targetId);

  const [existing] = await db
    .select()
    .from(chats)
    .where(
      and(
        eq(chats.communityId, communityId),
        eq(chats.type, 'private'),
        eq(chats.participantA, participantA),
        eq(chats.participantB, participantB),
      ),
    )
    .limit(1);

  if (existing) {
    await joinChat(existing.id, requesterId);
    if (firstMessageText?.trim()) {
      await sendMessage(existing.id, requesterId, { text: firstMessageText.trim() });
      const [refreshed] = await db.select().from(chats).where(eq(chats.id, existing.id)).limit(1);
      return toChatResponse(refreshed ?? existing);
    }
    return toChatResponse(existing);
  }

  // شرط "عضو بالمنتدى" (security-spec.md قسم ٨) — لفرع "reuse" أعلاه
  // joinChat يفرضه ضمناً، لكن هذا الفرع (إنشاء جديد) يكتب chatMembers مباشرة
  // بمعاملة بلا المرور بـjoinChat، فيحتاج نفس التحقق صراحة هنا.
  const [requesterCommunityMembership] = await db
    .select({ userId: communityMemberships.userId })
    .from(communityMemberships)
    .where(and(eq(communityMemberships.userId, requesterId), eq(communityMemberships.communityId, communityId)))
    .limit(1);
  if (!requesterCommunityMembership) {
    throw forbidden('chat/not-a-community-member', 'You must be a member of this community');
  }

  // قرار تصميم (حُسم ٢٠٢٦-١٢-١٠ بتفويض المالك): الهدف أيضاً يجب أن يكون عضواً
  // بالمنتدى نفسه — الدردشة الخاصة مرتبطة بسياق منتدى، فلا معنى لدعوة من
  // خارجه عبره. يمنع أيضاً إنشاء محادثات "شبح" مع مستخدمين لم ينضموا أصلاً.
  const [targetCommunityMembership] = await db
    .select({ userId: communityMemberships.userId })
    .from(communityMemberships)
    .where(and(eq(communityMemberships.userId, targetId), eq(communityMemberships.communityId, communityId)))
    .limit(1);
  if (!targetCommunityMembership) {
    throw forbidden('chat/target-not-a-community-member', 'The target user is not a member of this community');
  }

  const requesterRole = await getUserRole(communityId, requesterId);
  const isLeader = requesterRole === 'owner' || requesterRole === 'curator';
  if (!isLeader && !(await isChatRequestAllowed(targetId, requesterId))) {
    throw forbidden('chat/request-not-allowed', 'This user is not accepting chat requests right now');
  }

  const id = generateId();
  const now = Date.now();

  const row = await db.transaction(async (tx) => {
    const [chat] = await tx
      .insert(chats)
      .values({
        id,
        communityId,
        type: 'private',
        createdBy: requesterId,
        createdAt: now,
        lastMessageAt: now,
        lastMessageText: '',
        membersCount: 2,
        participantA,
        participantB,
        status: 'pending',
      })
      .returning();

    await tx.insert(chatMembers).values([
      { chatId: id, userId: requesterId, joinedAt: now },
      { chatId: id, userId: targetId, joinedAt: now },
    ]);

    return chat;
  });

  if (firstMessageText?.trim()) {
    await sendMessage(id, requesterId, { text: firstMessageText.trim() });
    const [refreshed] = await db.select().from(chats).where(eq(chats.id, id)).limit(1);
    return toChatResponse(refreshed ?? row);
  }

  return toChatResponse(row);
}

/** يطابق chatService.acceptChatRequest — المستلِم فقط (غير createdBy)، pending←accepted. */
export async function acceptChatRequest(chatId: string, userId: string): Promise<void> {
  const [chat] = await db.select().from(chats).where(eq(chats.id, chatId)).limit(1);
  if (!chat) {
    throw notFound('chat/not-found', 'Chat not found');
  }
  if (chat.type !== 'private' || chat.status !== 'pending') {
    throw badRequest('chat/not-pending', 'This chat has no pending request');
  }
  if (chat.createdBy === userId) {
    throw forbidden('chat/cannot-accept-own-request', 'The requester cannot accept their own request');
  }
  if (chat.participantA !== userId && chat.participantB !== userId) {
    throw unauthorized('chat/not-a-participant');
  }

  await db.update(chats).set({ status: 'accepted' }).where(eq(chats.id, chatId));
}

/**
 * يطابق chatService.leavePrivateChatWithNotice — رسالة نظام ثم مغادرة، مع
 * تراجع (حذف رسالة النظام) لو فشلت المغادرة. الترتيب إلزامي أمنياً: قاعدة
 * إنشاء الرسالة تشترط عضوية حالية وقت الكتابة.
 */
export async function leavePrivateChatWithNotice(chatId: string, userId: string, systemText: string): Promise<void> {
  const message = await sendSystemMessage(chatId, userId, systemText);
  try {
    await leaveChat(chatId, userId);
  } catch (error) {
    await deleteMessage(chatId, message.id, userId).catch(() => {
      // فشل التراجع نفسه لا يُخفي الخطأ الأصلي — يُسجَّل فقط، نفس أفضل-جهد الأصلي.
    });
    throw error;
  }
}
