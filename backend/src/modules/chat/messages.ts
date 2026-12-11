import { and, desc, eq, lt } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { chatMembers, chats, messages } from '../../db/schema/chat.js';
import { communityMemberships } from '../../db/schema/communities.js';
import { forbidden, notFound } from '../../lib/errors.js';
import { generateId } from '../../lib/ids.js';
import { getChannel } from '../../realtime/channel.js';
import type { SendMediaMessageInput, SendMessageInput } from './schema.js';

export interface ChatMessageResponse {
  id: string;
  type: 'public' | 'private';
  kind: 'text' | 'image' | 'audio' | 'system';
  senderId: string;
  text: string;
  createdAt: number;
  imageUrl?: string;
  audioUrl?: string;
  durationSec?: number;
  replyToId?: string;
  replyToSenderName?: string;
  replyToText?: string;
}

type MessageRow = typeof messages.$inferSelect;

/** type الدردشة ليس عموداً على messages (كان تكراراً خاصاً بقيد قاعدة أمان
 * Firestore وحده — راجع docs/backend-migration.md قسم ٨). يُمرَّر هنا من
 * الجدول المحمَّل أصلاً بكل مسار كتابة/قراءة، لا يُخزَّن مكرَّراً. */
function toMessageResponse(row: MessageRow, chatType: 'public' | 'private'): ChatMessageResponse {
  return {
    id: row.id,
    type: chatType,
    kind: row.kind,
    senderId: row.senderId,
    text: row.text,
    createdAt: row.createdAt,
    ...(row.imageUrl ? { imageUrl: row.imageUrl } : {}),
    ...(row.audioUrl ? { audioUrl: row.audioUrl } : {}),
    ...(row.durationSec !== null ? { durationSec: row.durationSec } : {}),
    ...(row.replyToId ? { replyToId: row.replyToId } : {}),
    ...(row.replyToSenderName ? { replyToSenderName: row.replyToSenderName } : {}),
    ...(row.replyToText ? { replyToText: row.replyToText } : {}),
  };
}

export function chatMessagesChannelKey(chatId: string): string {
  return `chat:${chatId}:messages`;
}

function publishNewMessage(chatId: string, message: ChatMessageResponse): void {
  getChannel(chatMessagesChannelKey(chatId)).publish('message:new', message);
}

function publishDeletedMessage(chatId: string, messageId: string): void {
  getChannel(chatMessagesChannelKey(chatId)).publish('message:deleted', { id: messageId });
}

/**
 * يطابق قاعدة قراءة messages بـsecurity-spec.md قسم ٨: رسالة عامة (type=='public')
 * لأي عضو بالمنتدى (بلا شرط عضوية الدردشة نفسها)، رسالة خاصة لعضو الدردشة فقط.
 */
export async function assertCanReadMessages(chatId: string, userId: string): Promise<typeof chats.$inferSelect> {
  const [chat] = await db.select().from(chats).where(eq(chats.id, chatId)).limit(1);
  if (!chat) {
    throw notFound('chat/not-found', 'Chat not found');
  }

  if (chat.type === 'public') {
    const [member] = await db
      .select({ userId: communityMemberships.userId })
      .from(communityMemberships)
      .where(and(eq(communityMemberships.userId, userId), eq(communityMemberships.communityId, chat.communityId)))
      .limit(1);
    if (!member) {
      throw forbidden('chat/not-a-community-member', 'You must be a member of this community');
    }
  } else {
    const [member] = await db
      .select({ userId: chatMembers.userId })
      .from(chatMembers)
      .where(and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, userId)))
      .limit(1);
    if (!member) {
      throw forbidden('chat/not-a-member', 'You must be a member of this chat');
    }
  }

  return chat;
}

async function loadChatAndAssertMember(chatId: string, userId: string) {
  const [chat] = await db.select().from(chats).where(eq(chats.id, chatId)).limit(1);
  if (!chat) {
    throw notFound('chat/not-found', 'Chat not found');
  }
  const [member] = await db
    .select({ userId: chatMembers.userId })
    .from(chatMembers)
    .where(and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, userId)))
    .limit(1);
  if (!member) {
    throw forbidden('chat/not-a-member', 'You must be a member of this chat to do this');
  }
  return chat;
}

/** يطابق chatService.sendMessage — رسالة + تحديث lastMessageAt/Text بمعاملة واحدة. */
export async function sendMessage(
  chatId: string,
  userId: string,
  input: SendMessageInput,
): Promise<ChatMessageResponse> {
  const chat = await loadChatAndAssertMember(chatId, userId);
  const now = Date.now();
  const id = generateId();

  const row = await db.transaction(async (tx) => {
    const [message] = await tx
      .insert(messages)
      .values({
        id,
        chatId,
        senderId: userId,
        kind: 'text',
        text: input.text,
        createdAt: now,
        ...(input.replyTo
          ? {
              replyToId: input.replyTo.id,
              replyToSenderName: input.replyTo.senderName,
              replyToText: input.replyTo.text,
            }
          : {}),
      })
      .returning();
    await tx.update(chats).set({ lastMessageAt: now, lastMessageText: input.text }).where(eq(chats.id, chatId));
    return message;
  });

  const response = toMessageResponse(row, chat.type);
  publishNewMessage(chatId, response);
  return response;
}

async function sendMediaMessage(
  chatId: string,
  userId: string,
  kind: 'image' | 'audio',
  input: SendMediaMessageInput,
): Promise<ChatMessageResponse> {
  const chat = await loadChatAndAssertMember(chatId, userId);
  const now = Date.now();
  const id = generateId();

  const row = await db.transaction(async (tx) => {
    const [message] = await tx
      .insert(messages)
      .values({
        id,
        chatId,
        senderId: userId,
        kind,
        text: '',
        ...(kind === 'image' ? { imageUrl: input.url } : { audioUrl: input.url, durationSec: input.durationSec ?? 0 }),
        createdAt: now,
        ...(input.replyTo
          ? {
              replyToId: input.replyTo.id,
              replyToSenderName: input.replyTo.senderName,
              replyToText: input.replyTo.text,
            }
          : {}),
      })
      .returning();
    await tx
      .update(chats)
      .set({ lastMessageAt: now, lastMessageText: input.previewText })
      .where(eq(chats.id, chatId));
    return message;
  });

  const response = toMessageResponse(row, chat.type);
  publishNewMessage(chatId, response);
  return response;
}

/** يطابق chatService.sendImageMessage — نفس نمط sendMessage، kind='image'. */
export function sendImageMessage(
  chatId: string,
  userId: string,
  input: SendMediaMessageInput,
): Promise<ChatMessageResponse> {
  return sendMediaMessage(chatId, userId, 'image', input);
}

/** يطابق chatService.sendAudioMessage — نفس نمط sendMessage، kind='audio'. */
export function sendAudioMessage(
  chatId: string,
  userId: string,
  input: SendMediaMessageInput,
): Promise<ChatMessageResponse> {
  return sendMediaMessage(chatId, userId, 'audio', input);
}

/**
 * يطابق chatService.sendSystemMessage — إشعار نظام (kind='system')، نص
 * جاهز من المستدعي (لا وصول للترجمة هنا، نفس قيد previewText بالوسائط).
 * بلا دعم رد. المستدعي (privateChat.ts) مسؤول عن ترتيب هذه الكتابة **قبل**
 * حذف العضوية عند المغادرة — قاعدة إنشاء الرسائل تشترط عضوية حالية.
 */
export async function sendSystemMessage(
  chatId: string,
  userId: string,
  text: string,
): Promise<ChatMessageResponse> {
  const chat = await loadChatAndAssertMember(chatId, userId);
  const now = Date.now();
  const id = generateId();

  const row = await db.transaction(async (tx) => {
    const [message] = await tx
      .insert(messages)
      .values({ id, chatId, senderId: userId, kind: 'system', text, createdAt: now })
      .returning();
    await tx.update(chats).set({ lastMessageAt: now, lastMessageText: text }).where(eq(chats.id, chatId));
    return message;
  });

  const response = toMessageResponse(row, chat.type);
  publishNewMessage(chatId, response);
  return response;
}

/** يطابق chatService.getOlderMessages — جلب لمرة واحدة، لا مستمع ثانٍ. */
export async function getOlderMessages(
  chatId: string,
  userId: string,
  beforeCreatedAt: number,
  pageSize = 50,
): Promise<ChatMessageResponse[]> {
  const chat = await assertCanReadMessages(chatId, userId);

  const rows = await db
    .select()
    .from(messages)
    .where(and(eq(messages.chatId, chatId), lt(messages.createdAt, beforeCreatedAt)))
    .orderBy(desc(messages.createdAt))
    .limit(pageSize);

  return rows.map((row) => toMessageResponse(row, chat.type));
}

/** الحالة الابتدائية لتدفّق SSE — آخر pageSize رسالة، نفس ترتيب/حد subscribeToMessages الأصلي. */
export async function getLatestMessages(chatId: string, userId: string, pageSize = 50): Promise<ChatMessageResponse[]> {
  const chat = await assertCanReadMessages(chatId, userId);

  const rows = await db
    .select()
    .from(messages)
    .where(eq(messages.chatId, chatId))
    .orderBy(desc(messages.createdAt))
    .limit(pageSize);

  return rows.map((row) => toMessageResponse(row, chat.type));
}

/**
 * حذف نهائي لصاحب الرسالة فقط + أفضل-جهد لتحديث معاينة الدردشة إن كانت
 * الأحدث — كتابتان منفصلتان عمداً، يطابق chatService.deleteMessage
 * (الحذف ينجح دائماً بمعزل عن نجاح تحديث المعاينة).
 */
export async function deleteMessage(chatId: string, messageId: string, userId: string): Promise<void> {
  const [row] = await db.select().from(messages).where(eq(messages.id, messageId)).limit(1);
  if (!row || row.chatId !== chatId) {
    throw notFound('chat/message-not-found', 'Message not found');
  }
  if (row.senderId !== userId) {
    throw forbidden('chat/not-message-owner', 'Only the sender can delete this message');
  }

  await db.delete(messages).where(eq(messages.id, messageId));
  publishDeletedMessage(chatId, messageId);

  try {
    const [chat] = await db.select().from(chats).where(eq(chats.id, chatId)).limit(1);
    if (!chat || row.createdAt < chat.lastMessageAt) return;

    const [newest] = await db
      .select()
      .from(messages)
      .where(eq(messages.chatId, chatId))
      .orderBy(desc(messages.createdAt))
      .limit(1);

    const previewText = !newest ? '' : newest.kind === 'audio' ? '🎤' : newest.kind === 'image' ? '📷' : newest.text;
    await db
      .update(chats)
      .set({ lastMessageAt: newest ? newest.createdAt : chat.createdAt, lastMessageText: previewText })
      .where(eq(chats.id, chatId));
  } catch {
    // أفضل-جهد — لا يُفشل الحذف نفسه، نفس سلوك النسخة الأصلية.
  }
}
