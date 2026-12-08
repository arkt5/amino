import { apiFetch } from '../../../core/config/api.ts';
import { subscribeSSE } from '../../../core/config/sse.ts';
import {
  ChatBan,
  ChatEntity,
  ChatMember,
  ChatMessage,
  ChatType,
  CreateChatInput,
  MyChatsResult,
  PublicChatsPageResult,
} from '../types/chat.types.ts';

export interface ReplyToInput {
  id: string;
  senderName: string;
  text: string;
}

interface ChatMemberApiResponse {
  uid: string;
  joinedAt: number;
  pinned?: boolean;
  backgroundUrl?: string;
  isCoHost?: boolean;
  coHostInvitePending?: boolean;
}

/** communityId ليس جزءاً من استجابة عضوية دردشة بالخادم (غير لازم بهذه الطبقة) — يُضاف هنا فقط لمطابقة ChatMember الأصلي. */
const toChatMember = (communityId: string, m: ChatMemberApiResponse): ChatMember => ({ ...m, communityId });

export const chatService = {
  async createPublicChat(communityId: string, _userId: string, input: CreateChatInput): Promise<ChatEntity> {
    const { chat } = await apiFetch<{ chat: ChatEntity }>(`/communities/${communityId}/chats`, {
      method: 'POST',
      body: input,
    });
    return chat;
  },

  /**
   * معرّف حتمي محلي (لا نداء خادم) — يبقى مفيداً لعرض رابط/معاينة قبل
   * الإنشاء الفعلي؛ الخادم أصبح مصدر الحقيقة الوحيد لمنع التكرار (قيد
   * UNIQUE جزئي على participantA/B، لا هذا المعرّف نفسه — راجع privateChat.ts).
   */
  privateChatId(userIdA: string, userIdB: string): string {
    return [userIdA, userIdB].sort().join('__');
  },

  getChatHostId(chat: ChatEntity): string {
    return chat.hostId || chat.createdBy;
  },

  /** يطابق createPrivateChat — إعادة استخدام الدردشة الموجودة أو إنشاء جديدة، الخادم يقرر كل شيء. */
  async createPrivateChat(
    communityId: string,
    _requesterId: string,
    targetId: string,
    firstMessageText?: string
  ): Promise<ChatEntity> {
    const { chat } = await apiFetch<{ chat: ChatEntity }>(`/communities/${communityId}/private-chats`, {
      method: 'POST',
      body: { targetId, firstMessageText },
    });
    return chat;
  },

  async getPublicChatsPage(communityId: string, cursor: number | null, pageSize = 20): Promise<PublicChatsPageResult> {
    const params = new URLSearchParams({ pageSize: String(pageSize) });
    if (cursor !== null) params.set('cursor', String(cursor));
    return apiFetch<PublicChatsPageResult>(`/communities/${communityId}/chats?${params.toString()}`);
  },

  async joinChat(_communityId: string, chatId: string, _userId: string): Promise<boolean> {
    try {
      await apiFetch(`/chats/${chatId}/join`, { method: 'POST' });
      return true;
    } catch (err) {
      console.error('Error joining chat:', err);
      return false;
    }
  },

  async leaveChat(_communityId: string, chatId: string, _userId: string): Promise<boolean> {
    try {
      await apiFetch(`/chats/${chatId}/leave`, { method: 'POST' });
      return true;
    } catch (err) {
      console.error('Error leaving chat:', err);
      return false;
    }
  },

  async getChat(_communityId: string, chatId: string): Promise<ChatEntity | null> {
    try {
      const { chat } = await apiFetch<{ chat: ChatEntity }>(`/chats/${chatId}`);
      return chat;
    } catch (error) {
      const err = error as { code?: string };
      if (err.code === 'chat/not-found') return null;
      console.error('Error fetching chat:', error);
      return null;
    }
  },

  async getMembership(_communityId: string, chatId: string, userId: string): Promise<ChatMember | null> {
    if (!userId) return null;
    try {
      const { membership } = await apiFetch<{ membership: ChatMemberApiResponse | null }>(`/chats/${chatId}/membership`);
      return membership ? toChatMember(_communityId, membership) : null;
    } catch (err) {
      console.error('Error fetching chat membership:', err);
      return null;
    }
  },

  async updateMembership(
    _communityId: string,
    chatId: string,
    _userId: string,
    updates: Partial<Pick<ChatMember, 'pinned' | 'backgroundUrl'>>
  ): Promise<void> {
    await apiFetch(`/chats/${chatId}/membership`, { method: 'PATCH', body: updates });
  },

  async acceptChatRequest(_communityId: string, chatId: string): Promise<void> {
    await apiFetch(`/chats/${chatId}/accept-request`, { method: 'POST' });
  },

  /**
   * يستبدل onSnapshot بمستمع SSE واحد للغرفة النشطة (القسم ١ من CLAUDE.md).
   * initial تحمل حتى pageSize رسالة (الأحدث أولاً)؛ message:new تُضاف لأول
   * المصفوفة وتُقصّ لنفس pageSize (نفس نافذة onSnapshot المتدحرجة الأصلية)؛
   * message:deleted تُزال بمطابقة id — بلا أي إعادة جلب REST لكل تغيّر.
   */
  subscribeToMessages(
    _communityId: string,
    chatId: string,
    _chatType: ChatType,
    onUpdate: (messages: ChatMessage[]) => void,
    onError: (err: unknown) => void,
    pageSize = 50
  ): () => void {
    let current: ChatMessage[] = [];
    return subscribeSSE(
      `/chats/${chatId}/messages/stream`,
      ['initial', 'message:new', 'message:deleted'],
      (eventName, data) => {
        if (eventName === 'initial') {
          current = data as ChatMessage[];
        } else if (eventName === 'message:new') {
          current = [data as ChatMessage, ...current].slice(0, pageSize);
        } else {
          const { id } = data as { id: string };
          current = current.filter((m) => m.id !== id);
        }
        onUpdate(current);
      },
      (err) => {
        console.error('Error listening to chat messages:', err);
        onError(err);
      }
    );
  },

  async getOlderMessages(
    _communityId: string,
    chatId: string,
    _chatType: ChatType,
    beforeCreatedAt: number,
    pageSize = 50
  ): Promise<ChatMessage[]> {
    try {
      const { messages } = await apiFetch<{ messages: ChatMessage[] }>(
        `/chats/${chatId}/messages/older?beforeCreatedAt=${beforeCreatedAt}&pageSize=${pageSize}`
      );
      return messages;
    } catch (err) {
      console.error('Error fetching older chat messages:', err);
      return [];
    }
  },

  async updateChat(_communityId: string, chatId: string, input: CreateChatInput): Promise<void> {
    await apiFetch(`/chats/${chatId}`, { method: 'PATCH', body: input });
  },

  async deleteChat(_communityId: string, chatId: string): Promise<void> {
    await apiFetch(`/chats/${chatId}`, { method: 'DELETE' });
  },

  async getMembersPreview(communityId: string, chatId: string, _limitCount = 8): Promise<ChatMember[]> {
    try {
      const { members } = await apiFetch<{ members: ChatMemberApiResponse[] }>(`/chats/${chatId}/members/preview`);
      return members.map((m) => toChatMember(communityId, m));
    } catch (err) {
      console.error('Error fetching chat members preview:', err);
      return [];
    }
  },

  async getMembersPage(
    communityId: string,
    chatId: string,
    cursor: number | null,
    pageSize = 30
  ): Promise<{ members: ChatMember[]; nextCursor: number | null }> {
    try {
      const params = new URLSearchParams({ pageSize: String(pageSize) });
      if (cursor !== null) params.set('cursor', String(cursor));
      const page = await apiFetch<{ members: ChatMemberApiResponse[]; nextCursor: number | null }>(
        `/chats/${chatId}/members?${params.toString()}`
      );
      return { members: page.members.map((m) => toChatMember(communityId, m)), nextCursor: page.nextCursor };
    } catch (err) {
      console.error('Error fetching chat members page:', err);
      return { members: [], nextCursor: null };
    }
  },

  /** الرسالة تصل عبر بث message:new للمستمع النشط؛ لا حاجة لإرجاع محتواها هنا. */
  async sendMessage(
    _communityId: string,
    chatId: string,
    _userId: string,
    text: string,
    _chatType: ChatType,
    replyTo?: ReplyToInput
  ): Promise<void> {
    const trimmed = text.trim();
    if (!trimmed) return;
    await apiFetch(`/chats/${chatId}/messages`, { method: 'POST', body: { text: trimmed, replyTo } });
  },

  async sendAudioMessage(
    _communityId: string,
    chatId: string,
    _userId: string,
    _chatType: ChatType,
    audioUrl: string,
    durationSec: number,
    previewText: string,
    replyTo?: ReplyToInput
  ): Promise<void> {
    await apiFetch(`/chats/${chatId}/messages/audio`, {
      method: 'POST',
      body: { url: audioUrl, durationSec, previewText, replyTo },
    });
  },

  async sendImageMessage(
    _communityId: string,
    chatId: string,
    _userId: string,
    _chatType: ChatType,
    imageUrl: string,
    previewText: string,
    replyTo?: ReplyToInput
  ): Promise<void> {
    await apiFetch(`/chats/${chatId}/messages/image`, {
      method: 'POST',
      body: { url: imageUrl, previewText, replyTo },
    });
  },

  /** حذف صاحب الرسالة فقط — الخادم يتحقق وينشر message:deleted للمستمعين، ويحدّث معاينة الدردشة إن لزم. */
  async deleteMessage(
    _communityId: string,
    chatId: string,
    messageId: string,
    _chatType: ChatType,
    _deletedCreatedAt: number
  ): Promise<void> {
    await apiFetch(`/chats/${chatId}/messages/${messageId}`, { method: 'DELETE' });
  },

  async getMyChatsInCommunity(_userId: string, communityId: string): Promise<MyChatsResult> {
    try {
      return await apiFetch<MyChatsResult>(`/communities/${communityId}/my-chats`);
    } catch (err) {
      console.error('Error fetching my chats in community:', err);
      return { chats: [], pinnedChatIds: [] };
    }
  },

  /**
   * يطابق leavePrivateChatWithNotice — أصبح نداءً واحداً (مسار الخادم
   * /leave-with-notice يُنسِّق رسالة النظام + المغادرة + التراجع عند الفشل
   * داخلياً، بدل ثلاث خطوات منفصلة بالواجهة).
   */
  async leavePrivateChatWithNotice(
    _communityId: string,
    chatId: string,
    _userId: string,
    _chatType: ChatType,
    systemText: string
  ): Promise<boolean> {
    try {
      await apiFetch(`/chats/${chatId}/leave-with-notice`, { method: 'POST', body: { systemText } });
      return true;
    } catch (err) {
      console.error('Error leaving private chat with notice:', err);
      return false;
    }
  },

  // ============================================================
  // OWNERSHIP TRANSFER / CLAIM, CO-HOST, KICK/BAN (public chats only)
  // ============================================================

  async setChatHost(_communityId: string, chatId: string, newHostId: string): Promise<void> {
    await apiFetch(`/chats/${chatId}/host`, { method: 'POST', body: { newHostId } });
  },

  async claimOwnership(_communityId: string, chatId: string, _leaderId: string): Promise<boolean> {
    try {
      await apiFetch(`/chats/${chatId}/claim-ownership`, { method: 'POST' });
      return true;
    } catch (err) {
      console.error('Error claiming chat ownership:', err);
      return false;
    }
  },

  async inviteCoHost(_communityId: string, chatId: string, targetUid: string): Promise<void> {
    await apiFetch(`/chats/${chatId}/co-hosts/${targetUid}/invite`, { method: 'POST' });
  },

  async acceptCoHostInvite(_communityId: string, chatId: string, _uid: string): Promise<void> {
    await apiFetch(`/chats/${chatId}/co-hosts/accept`, { method: 'POST' });
  },

  async declineCoHostInvite(_communityId: string, chatId: string, _uid: string): Promise<void> {
    await apiFetch(`/chats/${chatId}/co-hosts/decline`, { method: 'POST' });
  },

  async removeCoHost(_communityId: string, chatId: string, targetUid: string): Promise<void> {
    await apiFetch(`/chats/${chatId}/co-hosts/${targetUid}`, { method: 'DELETE' });
  },

  async kickMember(_communityId: string, chatId: string, targetUid: string): Promise<boolean> {
    try {
      await apiFetch(`/chats/${chatId}/members/${targetUid}/kick`, { method: 'POST' });
      return true;
    } catch (err) {
      console.error('Error kicking chat member:', err);
      return false;
    }
  },

  async banMember(
    _communityId: string,
    chatId: string,
    targetUid: string,
    _actingUserId: string,
    hours: number
  ): Promise<boolean> {
    try {
      await apiFetch(`/chats/${chatId}/members/${targetUid}/ban`, { method: 'POST', body: { hours } });
      return true;
    } catch (err) {
      console.error('Error banning chat member:', err);
      return false;
    }
  },

  async getActiveBan(_communityId: string, chatId: string, uid: string): Promise<ChatBan | null> {
    try {
      const { ban } = await apiFetch<{ ban: ChatBan | null }>(`/chats/${chatId}/members/${uid}/ban`);
      return ban;
    } catch (err) {
      console.error('Error fetching chat ban status:', err);
      return null;
    }
  },
};
