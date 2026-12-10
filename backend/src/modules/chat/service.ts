import { and, desc, eq, lt } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { chatMembers, chats } from '../../db/schema/chat.js';
import { communityMemberships } from '../../db/schema/communities.js';
import { forbidden, notFound } from '../../lib/errors.js';
import { generateId } from '../../lib/ids.js';
import type { CreateChatInput } from './schema.js';

export interface ChatResponse {
  id: string;
  communityId: string;
  type: 'public' | 'private';
  name: string;
  bio: string;
  coverUrl: string;
  iconUrl: string;
  createdBy: string;
  createdAt: number;
  lastMessageAt: number;
  lastMessageText: string;
  membersCount: number;
  participants?: string[];
  status?: 'pending' | 'accepted';
  hostId?: string;
}

export interface PublicChatsPageResult {
  chats: ChatResponse[];
  nextCursor: number | null;
}

type ChatRow = typeof chats.$inferSelect;

export function toChatResponse(row: ChatRow): ChatResponse {
  const participants =
    row.participantA && row.participantB ? [row.participantA, row.participantB] : undefined;
  return {
    id: row.id,
    communityId: row.communityId,
    type: row.type,
    name: row.name,
    bio: row.bio,
    coverUrl: row.coverUrl,
    iconUrl: row.iconUrl,
    createdBy: row.createdBy ?? '',
    createdAt: row.createdAt,
    lastMessageAt: row.lastMessageAt,
    lastMessageText: row.lastMessageText,
    membersCount: row.membersCount,
    ...(participants ? { participants } : {}),
    ...(row.status ? { status: row.status } : {}),
    ...(row.hostId ? { hostId: row.hostId } : {}),
  };
}

/** يطابق chatService.getChatHostId — المضيف الحالي = hostId إن وُجد، وإلا createdBy. */
export function getChatHostId(chat: ChatResponse): string {
  return chat.hostId || chat.createdBy;
}

async function assertCommunityMember(userId: string, communityId: string): Promise<void> {
  const [row] = await db
    .select({ userId: communityMemberships.userId })
    .from(communityMemberships)
    .where(and(eq(communityMemberships.userId, userId), eq(communityMemberships.communityId, communityId)))
    .limit(1);
  if (!row) {
    throw forbidden('chat/not-a-community-member', 'You must be a member of this community');
  }
}

/**
 * إنشاء دردشة عامة — المُنشئ يصير مضيفاً وعضواً أولاً بنفس المعاملة (يطابق
 * chatService.createPublicChat's writeBatch). عضوية المنتدى شرط مسبق يفرضه
 * الخادم (كان قاعدة Firestore: "عضو بالمنتدى" بقسم ٨ من security-spec.md).
 */
export async function createPublicChat(
  communityId: string,
  userId: string,
  input: CreateChatInput,
): Promise<ChatResponse> {
  await assertCommunityMember(userId, communityId);

  const id = generateId();
  const now = Date.now();

  const row = await db.transaction(async (tx) => {
    const [chat] = await tx
      .insert(chats)
      .values({
        id,
        communityId,
        type: 'public',
        name: input.name.trim(),
        bio: input.bio?.trim() ?? '',
        coverUrl: input.coverUrl ?? '',
        iconUrl: input.iconUrl ?? '',
        createdBy: userId,
        createdAt: now,
        lastMessageAt: now,
        lastMessageText: '',
        membersCount: 1,
      })
      .returning();

    await tx.insert(chatMembers).values({ chatId: id, userId, joinedAt: now });
    return chat;
  });

  return toChatResponse(row);
}

export async function getChat(chatId: string): Promise<ChatResponse | null> {
  const [row] = await db.select().from(chats).where(eq(chats.id, chatId)).limit(1);
  return row ? toChatResponse(row) : null;
}

/** يطابق chatService.getPublicChatsPage — مؤشر بقيمة lastMessageAt عادية. */
export async function getPublicChatsPage(
  communityId: string,
  cursor: number | null,
  pageSize = 20,
): Promise<PublicChatsPageResult> {
  const conditions = cursor !== null
    ? and(eq(chats.communityId, communityId), eq(chats.type, 'public'), lt(chats.lastMessageAt, cursor))
    : and(eq(chats.communityId, communityId), eq(chats.type, 'public'));

  const rows = await db
    .select()
    .from(chats)
    .where(conditions)
    .orderBy(desc(chats.lastMessageAt))
    .limit(pageSize);

  const nextCursor = rows.length === pageSize ? rows[rows.length - 1].lastMessageAt : null;
  return { chats: rows.map(toChatResponse), nextCursor };
}

async function assertHost(chatId: string, userId: string): Promise<ChatRow> {
  const [row] = await db.select().from(chats).where(eq(chats.id, chatId)).limit(1);
  if (!row) {
    throw notFound('chat/not-found', 'Chat not found');
  }
  const hostId = row.hostId || row.createdBy;
  if (hostId !== userId) {
    throw forbidden('chat/not-host', 'Only the chat host can do this');
  }
  return row;
}

/** تعديل مضيف فقط — كتابة واحدة مجمَّعة (name/bio/coverUrl/iconUrl)، يطابق chatService.updateChat. */
export async function updateChat(chatId: string, userId: string, input: CreateChatInput): Promise<void> {
  await assertHost(chatId, userId);
  await db
    .update(chats)
    .set({
      name: input.name.trim(),
      bio: input.bio?.trim() ?? '',
      coverUrl: input.coverUrl ?? '',
      iconUrl: input.iconUrl ?? '',
    })
    .where(eq(chats.id, chatId));
}

/**
 * حذف نهائي مضيف فقط. بفيرستور كان الحذف الفعلي للأعضاء/الرسائل مكلفاً
 * (حذف متسلسل = آلاف الكتابات المفوترة لدردشة نشطة)، فكان القرار المعماري
 * إبقاءها يتيمة ومنع قراءتها عبر قاعدة أمان بدل حذفها فعلياً
 * (docs/backend-migration.md قسم ١١). هذا القيد خاص بفيرستور حصراً — هنا
 * `onDelete: 'cascade'` على chat_members/messages (الدفعة ٢) يحذفها فعلياً
 * بذرية DB واحدة، بلا تكلفة إضافية تُذكر مهما كان عدد الرسائل. تحسين حقيقي
 * لا محاكاة للقيد القديم.
 */
export async function deleteChat(chatId: string, userId: string): Promise<void> {
  await assertHost(chatId, userId);
  await db.delete(chats).where(eq(chats.id, chatId));
}
