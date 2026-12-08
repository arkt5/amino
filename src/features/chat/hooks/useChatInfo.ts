import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { userProfileService, PublicUserProfile } from '../../../core/services/userProfileService.ts';
import { permissionsService } from '../../../core/services/permissionsService.ts';
import { chatService } from '../services/chatService.ts';
import { ChatEntity } from '../types/chat.types.ts';

const MEMBERS_PREVIEW_LIMIT = 8;

export const useChatInfo = (communityId?: string, chatId?: string) => {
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

  const [chat, setChat] = useState<ChatEntity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMember, setIsMember] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [togglingPinned, setTogglingPinned] = useState(false);

  const [hostProfile, setHostProfile] = useState<PublicUserProfile | null>(null);
  const [memberProfiles, setMemberProfiles] = useState<PublicUserProfile[]>([]);
  /** uids among `memberProfiles` who currently hold co-host status — for the small blue badge next to their name in the member grid. */
  const [coHostIds, setCoHostIds] = useState<Set<string>>(new Set());

  const [joining, setJoining] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  /**
   * Whether the current user holds a community leadership role (owner or
   * curator) — gates both "Transfer Ownership" (host must ALSO be a leader)
   * and "Claim Ownership" (any leader, regardless of hosting). A community-
   * level role, unrelated to this specific chat, so it's fetched once per
   * load alongside the chat/membership reads rather than derived from them.
   */
  const [isLeader, setIsLeader] = useState(false);

  const [claiming, setClaiming] = useState(false);
  const [claimConfirmOpen, setClaimConfirmOpen] = useState(false);

  const load = useCallback(async () => {
    if (!communityId || !chatId) {
      if (isMountedRef.current) setLoading(false);
      return;
    }

    if (isMountedRef.current) {
      setLoading(true);
      setError(null);
    }

    try {
      const [chatEntity, membership, role] = await Promise.all([
        chatService.getChat(communityId, chatId),
        user?.uid ? chatService.getMembership(communityId, chatId, user.uid) : Promise.resolve(null),
        user?.uid ? permissionsService.getUserRole(communityId, user.uid) : Promise.resolve<'owner' | 'curator' | 'member'>('member'),
      ]);

      if (!isMountedRef.current) return;

      if (!chatEntity) {
        setError(t.chatRoomLoadError);
        setLoading(false);
        return;
      }

      const hostId = chatService.getChatHostId(chatEntity);

      setChat(chatEntity);
      setIsMember(Boolean(membership));
      setPinned(membership?.pinned === true);
      setIsLeader(role === 'owner' || role === 'curator');

      const previewMembers = await chatService.getMembersPreview(communityId, chatId, MEMBERS_PREVIEW_LIMIT);
      if (!isMountedRef.current) return;

      setCoHostIds(new Set(previewMembers.filter((m) => m.isCoHost).map((m) => m.uid)));

      const uniqueIds = Array.from(
        new Set([hostId, ...previewMembers.map((m) => m.uid)].filter(Boolean))
      );
      const profiles = await userProfileService.getPublicUserProfiles(uniqueIds);
      if (!isMountedRef.current) return;

      const profileMap = new Map(profiles.map((p) => [p.uid, p]));
      setHostProfile(profileMap.get(hostId) || null);
      // The host already has their own section above, so exclude them here —
      // same filter-after-fetch pattern as useCommunityMembers.ts (see
      // CLAUDE.md's "قرارات معمارية مقصودة" #7) rather than a second query.
      setMemberProfiles(
        previewMembers
          .filter((m) => m.uid !== hostId)
          .map((m) => profileMap.get(m.uid))
          .filter((p): p is PublicUserProfile => Boolean(p))
      );

      setLoading(false);
    } catch (err) {
      console.error('Failed to load chat info:', err);
      if (isMountedRef.current) {
        setError(t.chatRoomLoadError);
        setLoading(false);
      }
    }
  }, [communityId, chatId, user?.uid, t.chatRoomLoadError]);

  useEffect(() => {
    load();
  }, [load]);

  const handleJoin = useCallback(async () => {
    if (!communityId || !chatId || !user?.uid) return;

    setJoining(true);
    try {
      const ok = await chatService.joinChat(communityId, chatId, user.uid);
      if (!ok) {
        if (isMountedRef.current) showToastKey('chatJoinError', 'error');
        return;
      }
      if (!isMountedRef.current) return;

      setIsMember(true);
      setChat((prev) => (prev ? { ...prev, membersCount: prev.membersCount + 1 } : prev));

      const [ownProfile] = await userProfileService.getPublicUserProfiles([user.uid]);
      if (isMountedRef.current && ownProfile) {
        setMemberProfiles((prev) => [...prev, ownProfile]);
      }
    } catch (err) {
      console.error('Failed to join chat:', err);
      if (isMountedRef.current) showToastKey('chatJoinError', 'error');
    } finally {
      if (isMountedRef.current) setJoining(false);
    }
  }, [communityId, chatId, user?.uid, showToastKey]);

  /** "Pin to my chats" row — personal to the current user, same field/service call as ChatPrivateSettingsSheet's toggle, now also reachable from a public chat's info screen. */
  const togglePinned = useCallback(async () => {
    if (!communityId || !chatId || !user?.uid) return;

    const next = !pinned;
    setTogglingPinned(true);
    setPinned(next);
    try {
      await chatService.updateMembership(communityId, chatId, user.uid, { pinned: next });
    } catch (err) {
      console.error('Failed to update chat pin:', err);
      if (isMountedRef.current) {
        setPinned(!next);
        showToastKey('chatPinUpdateError', 'error');
      }
    } finally {
      if (isMountedRef.current) setTogglingPinned(false);
    }
  }, [communityId, chatId, user?.uid, pinned, showToastKey]);

  const openLeaveConfirm = useCallback(() => setLeaveConfirmOpen(true), []);
  const closeLeaveConfirm = useCallback(() => setLeaveConfirmOpen(false), []);

  const confirmLeave = useCallback(async () => {
    if (!communityId || !chatId || !user?.uid) return;

    setLeaving(true);
    try {
      const ok = await chatService.leaveChat(communityId, chatId, user.uid);
      if (!ok) {
        if (isMountedRef.current) showToastKey('chatLeaveError', 'error');
        return;
      }
      if (isMountedRef.current) {
        setIsMember(false);
        setLeaveConfirmOpen(false);
        setChat((prev) => (prev ? { ...prev, membersCount: Math.max(0, prev.membersCount - 1) } : prev));
        setMemberProfiles((prev) => prev.filter((p) => p.uid !== user.uid));
      }
    } catch (err) {
      console.error('Failed to leave chat:', err);
      if (isMountedRef.current) showToastKey('chatLeaveError', 'error');
    } finally {
      if (isMountedRef.current) setLeaving(false);
    }
  }, [communityId, chatId, user?.uid, showToastKey]);

  const openDeleteConfirm = useCallback(() => setDeleteConfirmOpen(true), []);
  const closeDeleteConfirm = useCallback(() => setDeleteConfirmOpen(false), []);

  /**
   * Host-only, permanent, non-cascading delete (see chatService.deleteChat's
   * own note, and docs/backend-migration.md, for why the members/messages
   * subcollections are deliberately left behind rather than recursively
   * deleted). Returns whether it succeeded so the caller can navigate the
   * host away — there is no more chat to show afterward.
   */
  const confirmDelete = useCallback(async () => {
    if (!communityId || !chatId || !user?.uid || !chat || chatService.getChatHostId(chat) !== user.uid) return false;

    setDeleting(true);
    try {
      await chatService.deleteChat(communityId, chatId);
      if (isMountedRef.current) setDeleteConfirmOpen(false);
      return true;
    } catch (err) {
      console.error('Failed to delete chat:', err);
      if (isMountedRef.current) showToastKey('chatDeleteError', 'error');
      return false;
    } finally {
      if (isMountedRef.current) setDeleting(false);
    }
  }, [communityId, chatId, user?.uid, chat, showToastKey]);

  const isHost = Boolean(user?.uid && chat && user.uid === chatService.getChatHostId(chat));

  const openClaimConfirm = useCallback(() => setClaimConfirmOpen(true), []);
  const closeClaimConfirm = useCallback(() => setClaimConfirmOpen(false), []);

  /**
   * A community leader takes host from whoever currently holds it — see
   * chatService.claimOwnership (joins the chat first if needed, then sets
   * hostId). Re-runs the full `load()` afterward rather than patching state
   * piecemeal: claiming changes the host section, the host badge, and
   * potentially membersCount/membership all at once, and this is a rare
   * enough action that a fresh load is simpler and more obviously correct
   * than hand-updating every derived field.
   */
  const confirmClaim = useCallback(async () => {
    if (!communityId || !chatId || !user?.uid) return false;

    setClaiming(true);
    try {
      const ok = await chatService.claimOwnership(communityId, chatId, user.uid);
      if (!ok) {
        if (isMountedRef.current) showToastKey('chatClaimOwnershipError', 'error');
        return false;
      }
      if (isMountedRef.current) {
        setClaimConfirmOpen(false);
        await load();
      }
      return true;
    } catch (err) {
      console.error('Failed to claim chat ownership:', err);
      if (isMountedRef.current) showToastKey('chatClaimOwnershipError', 'error');
      return false;
    } finally {
      if (isMountedRef.current) setClaiming(false);
    }
  }, [communityId, chatId, user?.uid, showToastKey, load]);

  return {
    chat,
    loading,
    error,
    refetch: load,
    isMember,
    pinned,
    togglingPinned,
    togglePinned,
    isHost,
    /** Community leader (owner/curator) — see canTransferOwnership/canClaimOwnership below. */
    isLeader,
    /** Host AND a community leader — only such a host can start a voluntary transfer. */
    canTransferOwnership: isHost && isLeader,
    /** A community leader who isn't already this chat's host. */
    canClaimOwnership: isLeader && !isHost,
    claiming,
    claimConfirmOpen,
    openClaimConfirm,
    closeClaimConfirm,
    confirmClaim,
    hostProfile,
    memberProfiles,
    coHostIds,
    joining,
    handleJoin,
    leaving,
    leaveConfirmOpen,
    openLeaveConfirm,
    closeLeaveConfirm,
    confirmLeave,
    deleting,
    deleteConfirmOpen,
    openDeleteConfirm,
    closeDeleteConfirm,
    confirmDelete,
  };
};
