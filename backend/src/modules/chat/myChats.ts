import { and, eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { chatMembers, chats } from '../../db/schema/chat.js';
import { toChatResponse, type ChatResponse } from './service.js';

export interface MyChatsResult {
  chats: ChatResponse[];
  pinnedChatIds: string[];
}

/**
 * يطابق chatService.getMyChatsInCommunity — كل دردشاتي (عامة+خاصة) بمنتدى
 * واحد، مثبَّتة أولاً ثم بـlastMessageAt. هنا JOIN واحد بدل مسارين
 * (Collection Group ثم دفعات documentId() in) — نفس تحسين myCommunities.ts
 * بوحدة communities (الدفعة ٦هـ).
 */
export async function getMyChatsInCommunity(userId: string, communityId: string): Promise<MyChatsResult> {
  const rows = await db
    .select({ chat: chats, pinned: chatMembers.pinned })
    .from(chatMembers)
    .innerJoin(chats, eq(chatMembers.chatId, chats.id))
    .where(and(eq(chatMembers.userId, userId), eq(chats.communityId, communityId)));

  const sorted = rows.slice().sort((a, b) => {
    const aPinned = a.pinned ? 1 : 0;
    const bPinned = b.pinned ? 1 : 0;
    if (aPinned !== bPinned) return bPinned - aPinned;
    return b.chat.lastMessageAt - a.chat.lastMessageAt;
  });

  return {
    chats: sorted.map((r) => toChatResponse(r.chat)),
    pinnedChatIds: rows.filter((r) => r.pinned).map((r) => r.chat.id),
  };
}
