import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { chatService } from '../services/chatService.ts';
import { useChatHost } from './useChatHost.ts';
import { useChatMembersList } from './useChatMembersList.ts';

/**
 * Host-only co-host management: the current co-hosts (with a remove
 * action) plus the full member list below for sending new invites. Both
 * sections are derived from the SAME paginated member fetch
 * (useChatMembersList already returns `isCoHost`/`coHostInvitePending` per
 * member) — no second query. Accepted simplification, same pattern as
 * CLAUDE.md's "قرارات معمارية مقصودة" #7 (filter-after-fetch, not an
 * exhaustive dedicated query): a co-host who happens to be past the first
 * loaded page won't appear in the "current co-hosts" section until more
 * pages are scrolled — acceptable for realistically small co-host counts.
 */
export const useChatCoHosts = (communityId?: string, chatId?: string) => {
  const { showToastKey } = useToast();

  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const { hostId, loading: hostLoading } = useChatHost(communityId, chatId);

  const {
    members,
    profiles,
    loading,
    loadingMore,
    hasMore,
    loadMore,
    error,
    refetch,
  } = useChatMembersList(communityId, chatId, hostId);

  // Local overlay for optimistic invite/remove — the next full refetch (if
  // any) reconciles with the server, but nothing here forces one.
  const [pendingOverrides, setPendingOverrides] = useState<Record<string, boolean>>({});
  const [coHostOverrides, setCoHostOverrides] = useState<Record<string, boolean>>({});

  const resolvedMembers = useMemo(
    () =>
      members.map((m) => ({
        ...m,
        isCoHost: coHostOverrides[m.uid] ?? m.isCoHost,
        coHostInvitePending: pendingOverrides[m.uid] ?? m.coHostInvitePending,
      })),
    [members, coHostOverrides, pendingOverrides]
  );

  const currentCoHosts = useMemo(() => resolvedMembers.filter((m) => m.isCoHost), [resolvedMembers]);
  const inviteCandidates = useMemo(() => resolvedMembers.filter((m) => !m.isCoHost), [resolvedMembers]);

  const [inviteTargetUid, setInviteTargetUid] = useState<string | null>(null);
  const [inviting, setInviting] = useState(false);
  const openInviteConfirm = useCallback((uid: string) => setInviteTargetUid(uid), []);
  const closeInviteConfirm = useCallback(() => setInviteTargetUid(null), []);

  const confirmInvite = useCallback(async () => {
    if (!communityId || !chatId || !inviteTargetUid) return false;

    setInviting(true);
    try {
      await chatService.inviteCoHost(communityId, chatId, inviteTargetUid);
      if (isMountedRef.current) {
        setPendingOverrides((prev) => ({ ...prev, [inviteTargetUid]: true }));
        setInviteTargetUid(null);
      }
      return true;
    } catch (err) {
      console.error('Failed to invite co-host:', err);
      if (isMountedRef.current) showToastKey('chatCoHostInviteError', 'error');
      return false;
    } finally {
      if (isMountedRef.current) setInviting(false);
    }
  }, [communityId, chatId, inviteTargetUid, showToastKey]);

  const [removeTargetUid, setRemoveTargetUid] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);
  const openRemoveConfirm = useCallback((uid: string) => setRemoveTargetUid(uid), []);
  const closeRemoveConfirm = useCallback(() => setRemoveTargetUid(null), []);

  const confirmRemove = useCallback(async () => {
    if (!communityId || !chatId || !removeTargetUid) return false;

    setRemoving(true);
    try {
      await chatService.removeCoHost(communityId, chatId, removeTargetUid);
      if (isMountedRef.current) {
        setCoHostOverrides((prev) => ({ ...prev, [removeTargetUid]: false }));
        setRemoveTargetUid(null);
      }
      return true;
    } catch (err) {
      console.error('Failed to remove co-host:', err);
      if (isMountedRef.current) showToastKey('chatCoHostRemoveError', 'error');
      return false;
    } finally {
      if (isMountedRef.current) setRemoving(false);
    }
  }, [communityId, chatId, removeTargetUid, showToastKey]);

  return {
    profiles,
    loading: loading || hostLoading,
    loadingMore,
    hasMore,
    loadMore,
    error,
    refetch,
    currentCoHosts,
    inviteCandidates,
    inviteTargetUid,
    inviteTargetProfile: inviteTargetUid ? profiles[inviteTargetUid] : undefined,
    openInviteConfirm,
    closeInviteConfirm,
    inviting,
    confirmInvite,
    removeTargetUid,
    removeTargetProfile: removeTargetUid ? profiles[removeTargetUid] : undefined,
    openRemoveConfirm,
    closeRemoveConfirm,
    removing,
    confirmRemove,
  };
};
