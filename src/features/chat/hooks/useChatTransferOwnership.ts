import { useState, useEffect, useRef, useCallback } from 'react';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { chatService } from '../services/chatService.ts';
import { useChatHost } from './useChatHost.ts';
import { useChatMembersList } from './useChatMembersList.ts';

/**
 * Member picker + confirm/execute for voluntary ownership transfer (the
 * current host hands off to a chat member they select). Gated entirely by
 * ChatInfoPage's own `canTransferOwnership` check before this route is even
 * reachable — this hook has no separate permission check of its own,
 * matching the security rule (chats update branch (e)), which is the real
 * enforcement either way.
 */
export const useChatTransferOwnership = (communityId?: string, chatId?: string) => {
  const { showToastKey } = useToast();

  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const { hostId, loading: hostLoading } = useChatHost(communityId, chatId);

  const { members, profiles, loading, loadingMore, hasMore, loadMore, error, refetch } = useChatMembersList(
    communityId,
    chatId,
    hostId
  );

  const [targetUid, setTargetUid] = useState<string | null>(null);
  const [transferring, setTransferring] = useState(false);

  const openConfirm = useCallback((uid: string) => setTargetUid(uid), []);
  const closeConfirm = useCallback(() => setTargetUid(null), []);

  const confirmTransfer = useCallback(async () => {
    if (!communityId || !chatId || !targetUid) return false;

    setTransferring(true);
    try {
      await chatService.setChatHost(communityId, chatId, targetUid);
      if (isMountedRef.current) setTargetUid(null);
      return true;
    } catch (err) {
      console.error('Failed to transfer chat ownership:', err);
      if (isMountedRef.current) showToastKey('chatTransferOwnershipError', 'error');
      return false;
    } finally {
      if (isMountedRef.current) setTransferring(false);
    }
  }, [communityId, chatId, targetUid, showToastKey]);

  return {
    members,
    profiles,
    loading: loading || hostLoading,
    loadingMore,
    hasMore,
    loadMore,
    error,
    refetch,
    targetUid,
    targetProfile: targetUid ? profiles[targetUid] : undefined,
    openConfirm,
    closeConfirm,
    transferring,
    confirmTransfer,
  };
};
