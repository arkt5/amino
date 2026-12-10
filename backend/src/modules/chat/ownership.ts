import { and, eq, sql } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { chatBans, chatMembers, chats } from '../../db/schema/chat.js';
import { badRequest, forbidden, notFound } from '../../lib/errors.js';
import { getUserRole } from '../communities/membership.js';
import { joinChat, leaveChat } from './membership.js';

type ChatRow = typeof chats.$inferSelect;

async function loadPublicChat(chatId: string): Promise<ChatRow> {
  const [chat] = await db.select().from(chats).where(eq(chats.id, chatId)).limit(1);
  if (!chat) {
    throw notFound('chat/not-found', 'Chat not found');
  }
  // القسم ١٠ بالكامل مقصور على الدردشات العامة — إصلاح (ب) بمراجعة
  // security-spec.md §١٠.٧: bans/co-host/host لا معنى لها بدردشة خاصة، ومنشئ
  // دردشة خاصة كان يقدر يستغل chatHostId() (تُرجع createdBy افتراضياً لأي
  // نوع) ليحظر الطرف الآخر بمحادثته الثنائية. مُطبَّق هنا منذ البداية.
  if (chat.type !== 'public') {
    throw badRequest('chat/not-public', 'This action is only available for public chats');
  }
  return chat;
}

function currentHostId(chat: ChatRow): string {
  return chat.hostId || chat.createdBy || '';
}

/**
 * يطابق chatService.setChatHost — كتابة واحدة يشتركها فرعان مختلفان
 * كلياً بالتفويض (security-spec.md §١٠.٢/١٠.٣)، القرار بينهما هنا صريح
 * بالكود (خادم مركزي) بدل تفرّع قاعدة إعلانية:
 * (أ) نقل طوعي: الفاعل هو المضيف الحالي، وقائد بالمنتدى أيضاً.
 * (ب) استحواذ جبري: الفاعل قائد بالمنتدى، وnewHostId == الفاعل نفسه فقط
 *     (لا يقدر "يستحوذ" لصالح شخص ثالث).
 */
export async function setChatHost(chatId: string, actorId: string, newHostId: string): Promise<void> {
  const chat = await loadPublicChat(chatId);
  const actorRole = await getUserRole(chat.communityId, actorId);
  const actorIsLeader = actorRole === 'owner' || actorRole === 'curator';

  const isVoluntaryTransfer = actorIsLeader && actorId === currentHostId(chat);
  const isForcedClaim = actorIsLeader && newHostId === actorId;

  if (!isVoluntaryTransfer && !isForcedClaim) {
    throw forbidden('chat/not-authorized', 'Only the current host or a community leader can set the chat host');
  }

  await db.update(chats).set({ hostId: newHostId }).where(eq(chats.id, chatId));
}

/**
 * يطابق chatService.claimOwnership — ينضم أولاً إن لزم (كتابتان متتاليتان
 * لا دفعة واحدة، نفس قيد Firestore الأصلي موثَّق بالدفعة ٢: فرع "hostId
 * فقط" لا يقدر يُجيز أيضاً تغيير membersCount بنفس الكتابة — هنا القيد غير
 * موجود فعلياً (معاملة SQL تقدر تضم الاثنين)، لكن أبقيت التسلسل لتطابق
 * السلوك المرصود، لا لضرورة تقنية جديدة).
 */
export async function claimOwnership(chatId: string, leaderId: string): Promise<void> {
  const [membership] = await db
    .select({ userId: chatMembers.userId })
    .from(chatMembers)
    .where(and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, leaderId)))
    .limit(1);
  if (!membership) {
    await joinChat(chatId, leaderId);
  }
  await setChatHost(chatId, leaderId, leaderId);
}

async function assertIsHost(chat: ChatRow, userId: string): Promise<void> {
  if (currentHostId(chat) !== userId) {
    throw forbidden('chat/not-host', 'Only the chat host can do this');
  }
}

/** يطابق chatService.inviteCoHost — المضيف الحالي فقط، يكتب coHostInvitePending فقط على سجل الهدف. */
export async function inviteCoHost(chatId: string, hostId: string, targetUid: string): Promise<void> {
  const chat = await loadPublicChat(chatId);
  await assertIsHost(chat, hostId);
  const result = await db
    .update(chatMembers)
    .set({ coHostInvitePending: true })
    .where(and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, targetUid)))
    .returning({ userId: chatMembers.userId });
  if (result.length === 0) {
    throw notFound('chat/target-not-a-member', 'Target user is not a member of this chat');
  }
}

/** يطابق chatService.acceptCoHostInvite — المدعو نفسه، وفقط إن كانت دعوة قائمة فعلاً. */
export async function acceptCoHostInvite(chatId: string, uid: string): Promise<void> {
  await loadPublicChat(chatId);
  const [member] = await db
    .select({ pending: chatMembers.coHostInvitePending })
    .from(chatMembers)
    .where(and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, uid)))
    .limit(1);
  if (!member) {
    throw notFound('chat/not-a-member', 'You are not a member of this chat');
  }
  if (!member.pending) {
    throw badRequest('chat/no-pending-invite', 'No pending co-host invite to accept');
  }
  await db
    .update(chatMembers)
    .set({ isCoHost: true, coHostInvitePending: false })
    .where(and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, uid)));
}

/** يطابق chatService.declineCoHostInvite — المدعو نفسه، يمسح الدعوة فقط. */
export async function declineCoHostInvite(chatId: string, uid: string): Promise<void> {
  await loadPublicChat(chatId);
  await db
    .update(chatMembers)
    .set({ coHostInvitePending: false })
    .where(and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, uid)));
}

/** يطابق chatService.removeCoHost — المضيف الحالي فقط. */
export async function removeCoHost(chatId: string, hostId: string, targetUid: string): Promise<void> {
  const chat = await loadPublicChat(chatId);
  await assertIsHost(chat, hostId);
  await db
    .update(chatMembers)
    .set({ isCoHost: false })
    .where(and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, targetUid)));
}

/**
 * يطابق قيد الاستهداف بـsecurity-spec.md §١٠.٥ حرفياً: المضيف يطرد/يحظر أي
 * أحد عدا نفسه (بما فيهم مضيف مشارك)؛ المضيف المشارك يستهدف عضواً عادياً
 * فقط (لا مضيفاً آخر، ولا المضيف نفسه). يُستخدَم من كل من kickMember
 * وbanMember معاً — نفس قيد الاستهداف بالضبط لكلا الإجراءين.
 */
async function assertCanModerate(chat: ChatRow, actorId: string, targetId: string): Promise<void> {
  if (actorId === targetId) {
    throw badRequest('chat/cannot-moderate-self', 'Use leave instead of moderating yourself');
  }

  const hostId = currentHostId(chat);
  const isActorHost = actorId === hostId;

  const [actorMembership] = await db
    .select({ isCoHost: chatMembers.isCoHost })
    .from(chatMembers)
    .where(and(eq(chatMembers.chatId, chat.id), eq(chatMembers.userId, actorId)))
    .limit(1);
  const isActorCoHost = actorMembership?.isCoHost === true;

  if (!isActorHost && !isActorCoHost) {
    throw forbidden('chat/not-authorized', 'Only the host or a co-host can do this');
  }

  if (targetId === hostId) {
    throw forbidden('chat/cannot-target-host', 'Cannot moderate the chat host');
  }

  if (isActorCoHost && !isActorHost) {
    const [targetMembership] = await db
      .select({ isCoHost: chatMembers.isCoHost })
      .from(chatMembers)
      .where(and(eq(chatMembers.chatId, chat.id), eq(chatMembers.userId, targetId)))
      .limit(1);
    if (targetMembership?.isCoHost) {
      throw forbidden('chat/cannot-target-cohost', 'Co-hosts cannot moderate other co-hosts');
    }
  }
}

/** يطابق chatService.kickMember — مطابق ميكانيكياً لـleaveChat، فقط بصلاحية إدارية على عضو آخر. */
export async function kickMember(chatId: string, actorId: string, targetUid: string): Promise<void> {
  const chat = await loadPublicChat(chatId);
  await assertCanModerate(chat, actorId, targetUid);
  await leaveChat(chatId, targetUid);
}

/**
 * يطابق chatService.banMember — نفس قيد الاستهداف أعلاه، معاملة واحدة:
 * حذف العضوية (إن وُجدت) + كتابة سجل حظر.
 */
export async function banMember(chatId: string, actorId: string, targetUid: string, hours: number): Promise<void> {
  if (hours <= 0) {
    throw badRequest('chat/invalid-ban-duration', 'Ban duration must be positive');
  }
  const chat = await loadPublicChat(chatId);
  await assertCanModerate(chat, actorId, targetUid);

  const now = Date.now();
  await db.transaction(async (tx) => {
    // إصلاحان بهذا الإصدار (٢٠٢٦-١٢-٠٦):
    // (أ) كان العدّاد يُحسب بقيمة `chat.membersCount` مقروءة قبل بدء المعاملة
    //     (loadPublicChat أعلاه) — استُبدل بتعبير SQL ذري (GREATEST).
    // (ب) SELECT-ثم-DELETE منفصلان: حظران متزامنان لنفس العضو قد يقرأ كلاهما
    //     `existing` كموجود قبل أن يُنفَّذ أي حذف، فينقص العدّاد مرتين لعضوية
    //     واحدة فعلية. الإصلاح: الحذف نفسه (DELETE ... RETURNING) هو مصدر
    //     الحقيقة — العدّاد ينقص فقط إن أثّر الحذف فعلياً على صف (طلب متزامن
    //     ثانٍ يجد 0 صف متأثر، فلا ينقص العدّاد ثانيةً).
    const deletedRows = await tx
      .delete(chatMembers)
      .where(and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, targetUid)))
      .returning({ userId: chatMembers.userId });

    if (deletedRows.length > 0) {
      await tx
        .update(chats)
        .set({ membersCount: sql`GREATEST(${chats.membersCount} - 1, 0)` })
        .where(eq(chats.id, chatId));
    }

    await tx
      .insert(chatBans)
      .values({ chatId, userId: targetUid, bannedBy: actorId, bannedAt: now, bannedUntil: now + hours * 3_600_000 })
      .onConflictDoUpdate({
        target: [chatBans.chatId, chatBans.userId],
        set: { bannedBy: actorId, bannedAt: now, bannedUntil: now + hours * 3_600_000 },
      });
  });
}

export interface ChatBanResponse {
  uid: string;
  bannedBy: string;
  bannedAt: number;
  bannedUntil: number;
}

/** يطابق chatService.getActiveBan — null لو غير محظور أو انتهت المدة (بلا حذف السجل). */
export async function getActiveBan(chatId: string, uid: string): Promise<ChatBanResponse | null> {
  const [row] = await db
    .select()
    .from(chatBans)
    .where(and(eq(chatBans.chatId, chatId), eq(chatBans.userId, uid)))
    .limit(1);
  if (!row || row.bannedUntil <= Date.now()) return null;
  return { uid: row.userId, bannedBy: row.bannedBy ?? '', bannedAt: row.bannedAt, bannedUntil: row.bannedUntil };
}
