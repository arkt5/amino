import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { useJoinedCommunities } from '../../communities/index.ts';
import { chatService } from '../services/chatService.ts';
import { userProfileService } from '../../../core/services/userProfileService.ts';
import { useProfilesMap } from '../../../core/hooks/useProfilesMap.ts';
import { ChatEntity } from '../types/chat.types.ts';

/**
 * Drives both the bottom-tab chat hub (all joined communities, a rail to
 * switch between them) and the drawer's "my chats" page (one community fixed
 * from the route, no rail) — same data shape, `lockedCommunityId` just skips
 * the rail/selection state when the caller already knows which community.
 */
export const useChatHub = (lockedCommunityId?: string) => {
  const { user } = useAuthContext();
  const { t } = useLocale();
  const { showToastKey } = useToast();
  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // The rail's community list is only fetched when there's no locked community.
  const { communities, loading: communitiesLoading } = useJoinedCommunities(!lockedCommunityId);

  const [selectedCommunityId, setSelectedCommunityId] = useState<string | undefined>(lockedCommunityId);

  // Default to the first joined community once the list loads (bottom-tab mode only).
  useEffect(() => {
    if (lockedCommunityId) return;
    if (!selectedCommunityId && communities.length > 0) {
      setSelectedCommunityId(communities[0].id);
    }
  }, [lockedCommunityId, communities, selectedCommunityId]);

  // Whichever community's chats are currently loaded — same value in both
  // modes, just from a different source (route param vs. rail selection).
  const activeCommunityId = lockedCommunityId || selectedCommunityId;

  const [chats, setChats] = useState<ChatEntity[]>([]);
  const [pinnedChatIds, setPinnedChatIds] = useState<Set<string>>(new Set());
  const [chatsLoading, setChatsLoading] = useState(true);
  const [chatsError, setChatsError] = useState<string | null>(null);

  const loadChats = useCallback(async () => {
    if (!user?.uid || !selectedCommunityId) {
      if (isMountedRef.current) {
        setChats([]);
        setPinnedChatIds(new Set());
        setChatsLoading(false);
      }
      return;
    }

    if (isMountedRef.current) {
      setChatsLoading(true);
      setChatsError(null);
    }

    try {
      const result = await chatService.getMyChatsInCommunity(user.uid, selectedCommunityId);
      if (!isMountedRef.current) return;
      setChats(result.chats);
      setPinnedChatIds(new Set(result.pinnedChatIds));
      setChatsLoading(false);
    } catch (err) {
      console.error('Failed to load chat hub chats:', err);
      if (isMountedRef.current) {
        setChatsError('error');
        setChatsLoading(false);
      }
    }
  }, [user?.uid, selectedCommunityId]);

  useEffect(() => {
    loadChats();
  }, [loadChats]);

  const otherParticipantIds = useMemo(
    () =>
      chats
        .filter((c) => c.type === 'private')
        .map((c) => c.participants?.find((p) => p !== user?.uid)),
    [chats, user?.uid]
  );
  const { profiles: profilesRecord, loading: profilesLoading } = useProfilesMap(otherParticipantIds);
  const profiles = useMemo(() => new Map(Object.entries(profilesRecord)), [profilesRecord]);

  // Combined so the exposed loading flag keeps covering profile readiness
  // too, exactly like the previous single fused fetch did — a row must
  // never render with chats ready but its private-chat partner's name/avatar
  // still missing.
  const needsProfiles = otherParticipantIds.some(Boolean);
  const combinedChatsLoading = chatsLoading || (needsProfiles && profilesLoading);

  // ---- Row long-press actions: pin/unpin, delete (= leave) ----

  const [actionsChatId, setActionsChatId] = useState<string | null>(null);
  const openRowActions = useCallback((chatId: string) => setActionsChatId(chatId), []);
  const closeRowActions = useCallback(() => setActionsChatId(null), []);

  const [togglingPinnedChatId, setTogglingPinnedChatId] = useState<string | null>(null);

  // Same sort rule chatService.getMyChatsInCommunity applies server-side —
  // used both for the optimistic reorder below and to restore it exactly if
  // the write fails, so `chats`' order and `pinnedChatIds` never diverge.
  const sortByPinned = (list: ChatEntity[], pinnedSet: Set<string>) =>
    [...list].sort((a, b) => {
      const aPinned = pinnedSet.has(a.id) ? 1 : 0;
      const bPinned = pinnedSet.has(b.id) ? 1 : 0;
      if (aPinned !== bPinned) return bPinned - aPinned;
      return b.lastMessageAt - a.lastMessageAt;
    });

  /** Works for either chat type — `pinned` lives on the membership doc, not the chat doc. */
  const toggleChatPinned = useCallback(
    async (chatId: string) => {
      if (!user?.uid || !activeCommunityId || togglingPinnedChatId) return;

      const next = !pinnedChatIds.has(chatId);
      const optimisticPinned = new Set(pinnedChatIds);
      if (next) optimisticPinned.add(chatId);
      else optimisticPinned.delete(chatId);

      setTogglingPinnedChatId(chatId);
      setPinnedChatIds(optimisticPinned);
      setChats((prev) => sortByPinned(prev, optimisticPinned));

      try {
        await chatService.updateMembership(activeCommunityId, chatId, user.uid, { pinned: next });
      } catch (err) {
        console.error('Failed to update chat pin:', err);
        if (isMountedRef.current) {
          setPinnedChatIds(pinnedChatIds);
          setChats((prev) => sortByPinned(prev, pinnedChatIds));
          showToastKey('chatPinUpdateError', 'error');
        }
      } finally {
        if (isMountedRef.current) setTogglingPinnedChatId(null);
      }

      if (isMountedRef.current) setActionsChatId(null);
    },
    [user?.uid, activeCommunityId, togglingPinnedChatId, pinnedChatIds, showToastKey]
  );

  const [deleteConfirmChatId, setDeleteConfirmChatId] = useState<string | null>(null);
  const [deletingChatId, setDeletingChatId] = useState<string | null>(null);

  const openDeleteConfirm = useCallback((chatId: string) => {
    setActionsChatId(null);
    setDeleteConfirmChatId(chatId);
  }, []);
  const closeDeleteConfirm = useCallback(() => setDeleteConfirmChatId(null), []);

  /**
   * "Delete" from the list row is the same function as leaving the chat
   * (per the request this shipped for) — public: plain leaveChat, same as
   * ChatInfoPage's leave button; private: chatService.leavePrivateChatWithNotice,
   * same departure-notice sequence the open room's leave button uses.
   */
  const confirmDeleteChat = useCallback(async () => {
    const chatId = deleteConfirmChatId;
    const chat = chats.find((c) => c.id === chatId);
    if (!user?.uid || !activeCommunityId || !chatId || !chat) return false;

    setDeletingChatId(chatId);
    try {
      let ok: boolean;
      if (chat.type === 'private') {
        let displayName = user.displayName;
        if (!displayName) {
          const [ownProfile] = await userProfileService.getPublicUserProfiles([user.uid]);
          displayName = ownProfile?.displayName || ownProfile?.username || '';
        }
        const systemText = [t.chatSystemLeftPrefix, displayName, t.chatSystemLeftSuffix].filter(Boolean).join(' ');
        ok = await chatService.leavePrivateChatWithNotice(activeCommunityId, chatId, user.uid, chat.type, systemText);
      } else {
        ok = await chatService.leaveChat(activeCommunityId, chatId, user.uid);
      }

      if (!ok) {
        if (isMountedRef.current) showToastKey('chatLeaveError', 'error');
        return false;
      }

      if (isMountedRef.current) {
        setChats((prev) => prev.filter((c) => c.id !== chatId));
        setPinnedChatIds((prev) => {
          const next = new Set(prev);
          next.delete(chatId);
          return next;
        });
        setDeleteConfirmChatId(null);
      }
      return true;
    } catch (err) {
      console.error('Failed to delete chat from list:', err);
      if (isMountedRef.current) showToastKey('chatLeaveError', 'error');
      return false;
    } finally {
      if (isMountedRef.current) setDeletingChatId(null);
    }
  }, [deleteConfirmChatId, chats, user?.uid, activeCommunityId, showToastKey, t.chatSystemLeftPrefix, t.chatSystemLeftSuffix]);

  return {
    communities,
    communitiesLoading,
    selectedCommunityId,
    setSelectedCommunityId,
    chats,
    pinnedChatIds,
    profiles,
    chatsLoading: combinedChatsLoading,
    chatsError,
    refetch: loadChats,
    currentUserId: user?.uid,
    actionsChatId,
    openRowActions,
    closeRowActions,
    togglingPinnedChatId,
    toggleChatPinned,
    deleteConfirmChatId,
    deletingChatId,
    openDeleteConfirm,
    closeDeleteConfirm,
    confirmDeleteChat,
  };
};
