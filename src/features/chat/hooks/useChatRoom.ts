import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { useProfilesMap } from '../../../core/hooks/useProfilesMap.ts';
import { userProfileService } from '../../../core/services/userProfileService.ts';
import { generateId } from '../../../core/utils/generateId.ts';
import { chatService, ReplyToInput } from '../services/chatService.ts';
import { ChatEntity, ChatMessage, ChatBan } from '../types/chat.types.ts';

/** Cap on how many of a public chat's earliest-joined members are scanned for co-host status — see the coHostIds effect below for why this is an accepted, bounded simplification rather than a full membership query. */
const COHOST_SCAN_LIMIT = 100;

/** How close two timestamps must be to treat a pending echo as "confirmed". */
const PENDING_MATCH_WINDOW_MS = 20000;

const PAGE_SIZE = 50;

/** Reply quotes store a short excerpt only, never the full original text (see chat.types.ts). */
const MAX_REPLY_EXCERPT_LENGTH = 80;

export const useChatRoom = (communityId?: string, chatId?: string) => {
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

  // The current user's own private-chat preferences (members/{uid} doc) —
  // never the other participant's, see ChatMember.pinned/backgroundUrl.
  const [myPinned, setMyPinned] = useState(false);
  const [myBackgroundUrl, setMyBackgroundUrl] = useState('');

  // Public chats only — the viewer's own co-host status/invite, an active
  // ban blocking them from this specific chat, and the set of OTHER
  // members currently holding co-host (for the badge next to their name in
  // message bubbles, and to keep a co-host from targeting another co-host
  // via the moderation sheet below).
  const [myIsCoHost, setMyIsCoHost] = useState(false);
  const [myCoHostInvitePending, setMyCoHostInvitePending] = useState(false);
  const [banStatus, setBanStatus] = useState<ChatBan | null>(null);
  const [coHostIds, setCoHostIds] = useState<Set<string>>(new Set());

  const [liveMessages, setLiveMessages] = useState<ChatMessage[]>([]);
  const [pendingMessages, setPendingMessages] = useState<ChatMessage[]>([]);
  const [olderMessages, setOlderMessages] = useState<ChatMessage[]>([]);
  const [hasMoreOlder, setHasMoreOlder] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const olderInitializedRef = useRef(false);

  const [messageText, setMessageText] = useState('');
  const [sending, setSending] = useState(false);
  const [joining, setJoining] = useState(false);
  const [joinPromptOpen, setJoinPromptOpen] = useState(false);
  const pendingTextRef = useRef('');

  const loadRoom = useCallback(async () => {
    if (!communityId || !chatId) {
      if (isMountedRef.current) setLoading(false);
      return;
    }

    if (isMountedRef.current) {
      setLoading(true);
      setError(null);
    }

    try {
      const [chatEntity, membership] = await Promise.all([
        chatService.getChat(communityId, chatId),
        user?.uid ? chatService.getMembership(communityId, chatId, user.uid) : Promise.resolve(null),
      ]);

      if (!isMountedRef.current) return;

      if (!chatEntity) {
        setError(t.chatRoomLoadError);
        setLoading(false);
        return;
      }

      // Private chats have no join prompt — the request-policy gate at chat
      // creation already stands in for consent, so the recipient's own
      // membership doc (required for the message rules) is bootstrapped
      // silently the first time they open the room, reusing the same
      // idempotent joinChat() public chats use.
      let effectiveMemberStatus = Boolean(membership);
      if (
        chatEntity.type === 'private' &&
        !membership &&
        user?.uid &&
        chatEntity.participants?.includes(user.uid)
      ) {
        effectiveMemberStatus = await chatService.joinChat(communityId, chatId, user.uid);
        if (!isMountedRef.current) return;
      }

      setChat(chatEntity);
      setIsMember(effectiveMemberStatus);
      setMyPinned(membership?.pinned === true);
      setMyBackgroundUrl(membership?.backgroundUrl || '');
      setMyIsCoHost(membership?.isCoHost === true);
      setMyCoHostInvitePending(membership?.coHostInvitePending === true);

      if (chatEntity.type === 'public' && user?.uid) {
        const activeBan = await chatService.getActiveBan(communityId, chatId, user.uid);
        if (!isMountedRef.current) return;
        setBanStatus(activeBan);

        // Skipped entirely while banned — no point spending a read on the
        // co-host badge/targeting list for a screen that won't render the
        // room at all (see the banStatus-gated render in ChatRoomPage).
        if (!activeBan) {
          const membersPage = await chatService.getMembersPage(communityId, chatId, null, COHOST_SCAN_LIMIT);
          if (!isMountedRef.current) return;
          setCoHostIds(new Set(membersPage.members.filter((m) => m.isCoHost).map((m) => m.uid)));
        }
      }

      setLoading(false);
    } catch (err) {
      console.error('Failed to load chat room:', err);
      if (isMountedRef.current) {
        setError(t.chatRoomLoadError);
        setLoading(false);
      }
    }
  }, [communityId, chatId, user?.uid, t.chatRoomLoadError]);

  useEffect(() => {
    loadRoom();
  }, [loadRoom]);

  // The room's single realtime listener — only opened once the chat itself
  // is confirmed to exist, torn down on unmount or when the room changes.
  // Depends on `chat?.type` only, never the whole `chat` object — any future
  // setChat() call that only touches an unrelated field would otherwise
  // produce a new reference and needlessly tear down/reopen this listener,
  // even though a chat's `type` is fixed once created and can't actually
  // change.
  const chatType = chat?.type;
  const isBanned = banStatus !== null;
  useEffect(() => {
    if (!communityId || !chatId || !chatType || isBanned) return;

    olderInitializedRef.current = false;

    const unsubscribe = chatService.subscribeToMessages(
      communityId,
      chatId,
      chatType,
      (messages) => {
        if (!isMountedRef.current) return;
        setLiveMessages([...messages].reverse());
        if (!olderInitializedRef.current) {
          olderInitializedRef.current = true;
          setHasMoreOlder(messages.length === PAGE_SIZE);
        }
      },
      () => {
        if (isMountedRef.current) setError(t.chatRoomLoadError);
      },
      PAGE_SIZE
    );

    return unsubscribe;
  }, [communityId, chatId, chatType, isBanned, t.chatRoomLoadError]);

  // Drops a pending optimistic echo once the real message (same sender +
  // content, within a generous time window) shows up in the live snapshot —
  // the window covers clock skew between Date.now() here and the server
  // write, not just round-trip latency. Content match is kind-specific
  // (text vs. audioUrl vs. imageUrl) rather than always comparing `text` —
  // that field is '' for every media message, so two media sends from the
  // same sender in flight at once would otherwise match each other's echo
  // and prune the wrong local bubble. This also means an uploading
  // placeholder (kind set, url still undefined) never accidentally matches
  // a real message here — only removeUploadingPlaceholder clears those.
  useEffect(() => {
    setPendingMessages((prev) =>
      prev.filter(
        (p) =>
          !liveMessages.some(
            (m) =>
              m.senderId === p.senderId &&
              m.kind === p.kind &&
              (p.kind === 'audio' ? m.audioUrl === p.audioUrl : p.kind === 'image' ? m.imageUrl === p.imageUrl : m.text === p.text) &&
              Math.abs(m.createdAt - p.createdAt) < PENDING_MATCH_WINDOW_MS
          )
      )
    );
  }, [liveMessages]);

  const messages = useMemo(
    () => [...olderMessages, ...liveMessages, ...pendingMessages],
    [olderMessages, liveMessages, pendingMessages]
  );

  // For private chats, the other participant is included even before they've
  // sent a message, so the room header can show their name/avatar right away.
  const otherParticipantId = useMemo(
    () => (chat?.type === 'private' ? chat.participants?.find((p) => p !== user?.uid) : undefined),
    [chat, user?.uid]
  );
  const profileIds = useMemo(
    () => [...messages.map((m) => m.senderId), otherParticipantId],
    [messages, otherParticipantId]
  );
  const { profiles: profilesRecord } = useProfilesMap(profileIds);
  const profiles = useMemo(() => new Map(Object.entries(profilesRecord)), [profilesRecord]);

  const loadOlderMessages = useCallback(async () => {
    if (!communityId || !chatId || !chat || loadingOlder || !hasMoreOlder) return;
    const oldest = messages[0];
    if (!oldest) return;

    setLoadingOlder(true);
    try {
      const older = await chatService.getOlderMessages(communityId, chatId, chat.type, oldest.createdAt, PAGE_SIZE);
      if (!isMountedRef.current) return;
      setOlderMessages((prev) => [...[...older].reverse(), ...prev]);
      setHasMoreOlder(older.length === PAGE_SIZE);
    } finally {
      if (isMountedRef.current) setLoadingOlder(false);
    }
  }, [communityId, chatId, chat, loadingOlder, hasMoreOlder, messages]);

  const [replyTarget, setReplyTarget] = useState<ChatMessage | null>(null);

  const startReply = useCallback((message: ChatMessage) => setReplyTarget(message), []);
  const cancelReply = useCallback(() => setReplyTarget(null), []);

  const buildReplyToInput = useCallback((): ReplyToInput | undefined => {
    if (!replyTarget) return undefined;
    const senderName =
      replyTarget.senderId === user?.uid
        ? t.chatYouLabel
        : profiles.get(replyTarget.senderId)?.displayName || profiles.get(replyTarget.senderId)?.username || '';
    // Media messages have no `text` body (see chat.types.ts) — quote the same
    // placeholder the chat-list preview already uses for them instead of an
    // empty excerpt.
    const excerpt =
      replyTarget.kind === 'image'
        ? t.chatImageMessagePreview
        : replyTarget.kind === 'audio'
        ? t.chatVoiceMessagePreview
        : replyTarget.text.length > MAX_REPLY_EXCERPT_LENGTH
        ? `${replyTarget.text.slice(0, MAX_REPLY_EXCERPT_LENGTH)}…`
        : replyTarget.text;
    return { id: replyTarget.id, senderName, text: excerpt };
  }, [replyTarget, user?.uid, t.chatYouLabel, t.chatImageMessagePreview, t.chatVoiceMessagePreview, profiles]);

  const doSend = useCallback(
    async (text: string) => {
      if (!communityId || !chatId || !user?.uid || !chat) return;

      const replyTo = buildReplyToInput();

      // Render optimistically while the backend message request is in flight.
      const optimistic: ChatMessage = {
        id: `pending-${generateId()}`,
        type: chat.type,
        kind: 'text',
        senderId: user.uid,
        text,
        createdAt: Date.now(),
        ...(replyTo
          ? { replyToId: replyTo.id, replyToSenderName: replyTo.senderName, replyToText: replyTo.text }
          : {}),
      };
      setPendingMessages((prev) => [...prev, optimistic]);
      setReplyTarget(null);

      setSending(true);
      try {
        await chatService.sendMessage(communityId, chatId, user.uid, text, chat.type, replyTo);
      } catch (err) {
        console.error('Failed to send message:', err);
        if (isMountedRef.current) {
          setPendingMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
          showToastKey('chatSendError', 'error');
        }
      } finally {
        if (isMountedRef.current) setSending(false);
      }
    },
    [communityId, chatId, user?.uid, chat, showToastKey, buildReplyToInput]
  );

  /** Shows a local placeholder before the backend request; media upload remains in the component. */
  const addUploadingPlaceholder = useCallback(
    (kind: 'audio' | 'image'): string => {
      if (!chat || !user?.uid) return '';
      const tempId = `uploading-${generateId()}`;
      const placeholder: ChatMessage = {
        id: tempId,
        type: chat.type,
        kind,
        senderId: user.uid,
        text: '',
        createdAt: Date.now(),
      };
      setPendingMessages((prev) => [...prev, placeholder]);
      return tempId;
    },
    [chat, user?.uid]
  );

  const removeUploadingPlaceholder = useCallback((tempId: string) => {
    if (!tempId) return;
    setPendingMessages((prev) => prev.filter((m) => m.id !== tempId));
  }, []);

  const [sendingVoice, setSendingVoice] = useState(false);

  /** Sends the uploaded voice URL to the backend chat service with optimistic UI. */
  const sendVoiceMessage = useCallback(
    async (audioUrl: string, durationSec: number) => {
      if (!communityId || !chatId || !user?.uid || !chat) return;

      const replyTo = buildReplyToInput();
      const previewText = t.chatVoiceMessagePreview;

      const optimistic: ChatMessage = {
        id: `pending-${generateId()}`,
        type: chat.type,
        kind: 'audio',
        senderId: user.uid,
        text: '',
        audioUrl,
        durationSec,
        createdAt: Date.now(),
        ...(replyTo
          ? { replyToId: replyTo.id, replyToSenderName: replyTo.senderName, replyToText: replyTo.text }
          : {}),
      };
      setPendingMessages((prev) => [...prev, optimistic]);
      setReplyTarget(null);

      setSendingVoice(true);
      try {
        await chatService.sendAudioMessage(communityId, chatId, user.uid, chat.type, audioUrl, durationSec, previewText, replyTo);
      } catch (err) {
        console.error('Failed to send voice message:', err);
        if (isMountedRef.current) {
          setPendingMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
          showToastKey('chatSendError', 'error');
        }
      } finally {
        if (isMountedRef.current) setSendingVoice(false);
      }
    },
    [communityId, chatId, user?.uid, chat, showToastKey, buildReplyToInput, t.chatVoiceMessagePreview]
  );

  const [sendingImage, setSendingImage] = useState(false);

  /** Backend request half of an image message — same shape as sendVoiceMessage. */
  const sendImageMessage = useCallback(
    async (imageUrl: string) => {
      if (!communityId || !chatId || !user?.uid || !chat) return;

      const replyTo = buildReplyToInput();
      const previewText = t.chatImageMessagePreview;

      const optimistic: ChatMessage = {
        id: `pending-${generateId()}`,
        type: chat.type,
        kind: 'image',
        senderId: user.uid,
        text: '',
        imageUrl,
        createdAt: Date.now(),
        ...(replyTo
          ? { replyToId: replyTo.id, replyToSenderName: replyTo.senderName, replyToText: replyTo.text }
          : {}),
      };
      setPendingMessages((prev) => [...prev, optimistic]);
      setReplyTarget(null);

      setSendingImage(true);
      try {
        await chatService.sendImageMessage(communityId, chatId, user.uid, chat.type, imageUrl, previewText, replyTo);
      } catch (err) {
        console.error('Failed to send image message:', err);
        if (isMountedRef.current) {
          setPendingMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
          showToastKey('chatSendError', 'error');
        }
      } finally {
        if (isMountedRef.current) setSendingImage(false);
      }
    },
    [communityId, chatId, user?.uid, chat, showToastKey, buildReplyToInput, t.chatImageMessagePreview]
  );

  const confirmJoinAndSend = useCallback(async () => {
    if (!communityId || !chatId || !user?.uid) return;

    setJoining(true);
    try {
      const ok = await chatService.joinChat(communityId, chatId, user.uid);
      if (!ok) {
        if (isMountedRef.current) showToastKey('chatJoinError', 'error');
        return;
      }

      if (isMountedRef.current) {
        setIsMember(true);
        setJoinPromptOpen(false);
      }

      const text = pendingTextRef.current;
      pendingTextRef.current = '';
      if (text) {
        if (isMountedRef.current) setMessageText('');
        await doSend(text);
      }
    } catch (err) {
      console.error('Failed to join chat:', err);
      if (isMountedRef.current) showToastKey('chatJoinError', 'error');
    } finally {
      if (isMountedRef.current) setJoining(false);
    }
  }, [communityId, chatId, user?.uid, doSend, showToastKey]);

  const closeJoinPrompt = useCallback(() => {
    pendingTextRef.current = '';
    setJoinPromptOpen(false);
  }, []);

  const [deletingMessageId, setDeletingMessageId] = useState<string | null>(null);

  /**
   * Hard-deletes a message the current user sent. Removed from local state
   * immediately for the (common) case it's outside the live listener's tail
   * window (already-paginated `olderMessages`) — inside the window, the
   * listener's own next snapshot removes it too, this just avoids waiting
   * on that round trip for the deleter's own screen.
   */
  const deleteMessage = useCallback(
    async (messageId: string) => {
      if (!communityId || !chatId || !chat) return;

      // A message still shown as an optimistic/uploading local bubble
      // (pending-*/uploading-* ids, see doSend/addUploadingPlaceholder) was
      // never sent to the backend under this id — nothing to delete there
      // yet. MessageActionsSheet's canDelete doesn't know this distinction
      // (it only checks ownership), so this is the actual guard.
      const target = messages.find((m) => m.id === messageId);
      if (!target || messageId.startsWith('pending-') || messageId.startsWith('uploading-')) return;

      setDeletingMessageId(messageId);
      try {
        await chatService.deleteMessage(communityId, chatId, messageId, chat.type, target.createdAt);
        if (isMountedRef.current) {
          setOlderMessages((prev) => prev.filter((m) => m.id !== messageId));
          setLiveMessages((prev) => prev.filter((m) => m.id !== messageId));
          showToastKey('chatMessageDeleted', 'success');
        }
      } catch (err) {
        console.error('Failed to delete message:', err);
        if (isMountedRef.current) showToastKey('chatDeleteMessageError', 'error');
      } finally {
        if (isMountedRef.current) setDeletingMessageId(null);
      }
    },
    [communityId, chatId, chat, messages, showToastKey]
  );

  const [togglingPinned, setTogglingPinned] = useState(false);

  /** Private-chat settings sheet: pin toggle, personal to the current user only. */
  const togglePinned = useCallback(async () => {
    if (!communityId || !chatId || !user?.uid) return;

    const next = !myPinned;
    setTogglingPinned(true);
    setMyPinned(next);
    try {
      await chatService.updateMembership(communityId, chatId, user.uid, { pinned: next });
    } catch (err) {
      console.error('Failed to update chat pin:', err);
      if (isMountedRef.current) {
        setMyPinned(!next);
        showToastKey('chatPinUpdateError', 'error');
      }
    } finally {
      if (isMountedRef.current) setTogglingPinned(false);
    }
  }, [communityId, chatId, user?.uid, myPinned, showToastKey]);

  const [changingBackground, setChangingBackground] = useState(false);

  /** Private-chat settings sheet: personal wallpaper, never shared with the other participant. */
  const updateMyBackgroundUrl = useCallback(
    async (newBackgroundUrl: string) => {
      if (!communityId || !chatId || !user?.uid) return false;

      setChangingBackground(true);
      try {
        await chatService.updateMembership(communityId, chatId, user.uid, { backgroundUrl: newBackgroundUrl });
        if (isMountedRef.current) setMyBackgroundUrl(newBackgroundUrl);
        return true;
      } catch (err) {
        console.error('Failed to update chat background:', err);
        return false;
      } finally {
        if (isMountedRef.current) setChangingBackground(false);
      }
    },
    [communityId, chatId, user?.uid]
  );

  // Whether the CURRENT user is the recipient of a still-pending private chat
  // request (see ChatRequestSheet) — never true for the requester themselves,
  // who already "accepted" by sending it, nor for public chats or private
  // chats created before `status` existed (both default to 'accepted').
  const isPendingForMe = Boolean(
    chat?.type === 'private' && chat.status === 'pending' && user?.uid && chat.createdBy !== user.uid
  );

  const [accepting, setAccepting] = useState(false);
  const acceptChatRequest = useCallback(async () => {
    if (!communityId || !chatId) return;

    setAccepting(true);
    try {
      await chatService.acceptChatRequest(communityId, chatId);
      if (isMountedRef.current) {
        setChat((prev) => (prev ? { ...prev, status: 'accepted' } : prev));
      }
    } catch (err) {
      console.error('Failed to accept chat request:', err);
      if (isMountedRef.current) showToastKey('chatRequestAcceptError', 'error');
    } finally {
      if (isMountedRef.current) setAccepting(false);
    }
  }, [communityId, chatId, showToastKey]);

  // Declining is a plain leaveChat, never confirmLeavePrivateChat's system-
  // notice sequence below — the recipient never actually joined the
  // conversation, so a broadcast "X left" notice would be meaningless here.
  // Still destructive (deletes the membership doc, no undo), so it's gated
  // behind a ConfirmModal just like every other destructive action in this
  // file (CLAUDE.md section 5: "كل إجراء تدميري يتطلب ConfirmModal").
  const [declining, setDeclining] = useState(false);
  const [declineConfirmOpen, setDeclineConfirmOpen] = useState(false);
  const openDeclineConfirm = useCallback(() => setDeclineConfirmOpen(true), []);
  const closeDeclineConfirm = useCallback(() => setDeclineConfirmOpen(false), []);

  const declineChatRequest = useCallback(async () => {
    if (!communityId || !chatId || !user?.uid) return false;

    setDeclining(true);
    try {
      const ok = await chatService.leaveChat(communityId, chatId, user.uid);
      if (!ok && isMountedRef.current) showToastKey('chatLeaveError', 'error');
      else if (isMountedRef.current) setDeclineConfirmOpen(false);
      return ok;
    } catch (err) {
      console.error('Failed to decline chat request:', err);
      if (isMountedRef.current) showToastKey('chatLeaveError', 'error');
      return false;
    } finally {
      if (isMountedRef.current) setDeclining(false);
    }
  }, [communityId, chatId, user?.uid, showToastKey]);

  const [leavingPrivateChat, setLeavingPrivateChat] = useState(false);
  const [privateLeaveConfirmOpen, setPrivateLeaveConfirmOpen] = useState(false);

  const openPrivateLeaveConfirm = useCallback(() => setPrivateLeaveConfirmOpen(true), []);
  const closePrivateLeaveConfirm = useCallback(() => setPrivateLeaveConfirmOpen(false), []);

  /**
   * Leaves a private chat with a departure notice — the actual send-then-
   * leave-then-rollback-on-failure sequence now lives in
   * chatService.leavePrivateChatWithNotice (shared with useChatHub's row
   * delete action, see its own doc comment for why the writes must stay
   * sequential, never one transaction/batch). This hook only builds the
   * localized system text — chatService has no access to translations.
   */
  const confirmLeavePrivateChat = useCallback(async () => {
    if (!communityId || !chatId || !user?.uid || !chat) return false;

    setLeavingPrivateChat(true);
    try {
      // `user.displayName` can be empty for an account with no profile name
      // set anywhere; falling back to t.chatYouLabel ("You") would be wrong
      // here specifically — unlike its other uses in this file, this text is
      // broadcast into a shared message the OTHER participant reads, where
      // "You left the conversation" refers to the wrong person.
      let displayName = user.displayName;
      if (!displayName) {
        const [ownProfile] = await userProfileService.getPublicUserProfiles([user.uid]);
        displayName = ownProfile?.displayName || ownProfile?.username || '';
      }
      const systemText = [t.chatSystemLeftPrefix, displayName, t.chatSystemLeftSuffix]
        .filter(Boolean)
        .join(' ');

      const ok = await chatService.leavePrivateChatWithNotice(communityId, chatId, user.uid, chat.type, systemText);
      if (!ok) {
        if (isMountedRef.current) showToastKey('chatLeaveError', 'error');
        return false;
      }

      if (isMountedRef.current) setPrivateLeaveConfirmOpen(false);
      return true;
    } catch (err) {
      console.error('Failed to leave private chat:', err);
      if (isMountedRef.current) showToastKey('chatLeaveError', 'error');
      return false;
    } finally {
      if (isMountedRef.current) setLeavingPrivateChat(false);
    }
  }, [communityId, chatId, user?.uid, user?.displayName, chat, showToastKey, t.chatSystemLeftPrefix, t.chatSystemLeftSuffix]);

  // ============================================================
  // PUBLIC CHAT PERMISSIONS — co-host invite accept/decline, kick/ban
  // ============================================================

  /** Public chats only — undefined for private chats/no chat loaded yet (no host concept there). */
  const hostId = chat && chat.type === 'public' ? chatService.getChatHostId(chat) : undefined;
  const isHostViewer = Boolean(hostId && user?.uid && hostId === user.uid);
  /** Host or co-host — gates the avatar long-press moderation entry point below. Never true for private chats. */
  const canModerate = isHostViewer || myIsCoHost;

  const [acceptingCoHost, setAcceptingCoHost] = useState(false);
  const acceptCoHostInvite = useCallback(async () => {
    if (!communityId || !chatId || !user?.uid) return;

    setAcceptingCoHost(true);
    try {
      await chatService.acceptCoHostInvite(communityId, chatId, user.uid);
      if (isMountedRef.current) {
        setMyIsCoHost(true);
        setMyCoHostInvitePending(false);
      }
    } catch (err) {
      console.error('Failed to accept co-host invite:', err);
      if (isMountedRef.current) showToastKey('chatCoHostAcceptError', 'error');
    } finally {
      if (isMountedRef.current) setAcceptingCoHost(false);
    }
  }, [communityId, chatId, user?.uid, showToastKey]);

  const [decliningCoHost, setDecliningCoHost] = useState(false);
  const declineCoHostInvite = useCallback(async () => {
    if (!communityId || !chatId || !user?.uid) return;

    setDecliningCoHost(true);
    try {
      await chatService.declineCoHostInvite(communityId, chatId, user.uid);
      if (isMountedRef.current) setMyCoHostInvitePending(false);
    } catch (err) {
      console.error('Failed to decline co-host invite:', err);
      if (isMountedRef.current) showToastKey('chatCoHostDeclineError', 'error');
    } finally {
      if (isMountedRef.current) setDecliningCoHost(false);
    }
  }, [communityId, chatId, user?.uid, showToastKey]);

  // Avatar long-press → this sheet (kick / kick+ban) → either a plain
  // ConfirmModal (kick) or the hours-stepper modal (ban), never both open
  // at once — picking one from the sheet closes it first.
  const [moderationTargetUid, setModerationTargetUid] = useState<string | null>(null);
  const openModerationSheet = useCallback((uid: string) => setModerationTargetUid(uid), []);
  const closeModerationSheet = useCallback(() => setModerationTargetUid(null), []);

  const [kickConfirmUid, setKickConfirmUid] = useState<string | null>(null);
  const openKickConfirm = useCallback(() => {
    setKickConfirmUid(moderationTargetUid);
    setModerationTargetUid(null);
  }, [moderationTargetUid]);
  const closeKickConfirm = useCallback(() => setKickConfirmUid(null), []);

  const [kicking, setKicking] = useState(false);
  const confirmKick = useCallback(async () => {
    if (!communityId || !chatId || !kickConfirmUid) return false;

    setKicking(true);
    try {
      const ok = await chatService.kickMember(communityId, chatId, kickConfirmUid);
      if (!ok && isMountedRef.current) showToastKey('chatKickError', 'error');
      else if (isMountedRef.current) setKickConfirmUid(null);
      return ok;
    } catch (err) {
      console.error('Failed to kick chat member:', err);
      if (isMountedRef.current) showToastKey('chatKickError', 'error');
      return false;
    } finally {
      if (isMountedRef.current) setKicking(false);
    }
  }, [communityId, chatId, kickConfirmUid, showToastKey]);

  const [banTargetUid, setBanTargetUid] = useState<string | null>(null);
  const openBanModal = useCallback(() => {
    setBanTargetUid(moderationTargetUid);
    setModerationTargetUid(null);
  }, [moderationTargetUid]);
  const closeBanModal = useCallback(() => setBanTargetUid(null), []);

  const [banning, setBanning] = useState(false);
  const confirmBan = useCallback(
    async (hours: number) => {
      if (!communityId || !chatId || !banTargetUid || !user?.uid) return false;

      setBanning(true);
      try {
        const ok = await chatService.banMember(communityId, chatId, banTargetUid, user.uid, hours);
        if (!ok && isMountedRef.current) showToastKey('chatBanError', 'error');
        else if (isMountedRef.current) setBanTargetUid(null);
        return ok;
      } catch (err) {
        console.error('Failed to ban chat member:', err);
        if (isMountedRef.current) showToastKey('chatBanError', 'error');
        return false;
      } finally {
        if (isMountedRef.current) setBanning(false);
      }
    },
    [communityId, chatId, banTargetUid, user?.uid, showToastKey]
  );

  const handleSend = useCallback(() => {
    const trimmed = messageText.trim();
    if (!trimmed || sending) return;

    if (!isMember) {
      // Private chats never show the public "join this chat?" prompt — the
      // recipient's membership is meant to be bootstrapped silently on room
      // load (see loadRoom above). Reaching here means that silent join
      // didn't happen yet or failed transiently; retry it the same silent
      // way instead of surfacing a confirm modal that implies joining a
      // public room, which has no meaning for a 1-on-1 DM.
      if (chat?.type === 'private') {
        pendingTextRef.current = trimmed;
        setMessageText('');
        void confirmJoinAndSend();
        return;
      }

      pendingTextRef.current = trimmed;
      setJoinPromptOpen(true);
      return;
    }

    setMessageText('');
    void doSend(trimmed);
  }, [messageText, sending, isMember, chat, doSend, confirmJoinAndSend]);

  return {
    chat,
    loading,
    error,
    refetch: loadRoom,
    messages,
    profiles,
    currentUserId: user?.uid,
    messageText,
    setMessageText,
    sending,
    handleSend,
    loadingOlder,
    hasMoreOlder,
    loadOlderMessages,
    joining,
    joinPromptOpen,
    confirmJoinAndSend,
    closeJoinPrompt,
    deleteMessage,
    deletingMessageId,
    replyTarget,
    startReply,
    cancelReply,
    sendVoiceMessage,
    sendingVoice,
    sendImageMessage,
    sendingImage,
    addUploadingPlaceholder,
    removeUploadingPlaceholder,
    myPinned,
    togglingPinned,
    togglePinned,
    myBackgroundUrl,
    changingBackground,
    updateMyBackgroundUrl,
    isPendingForMe,
    accepting,
    acceptChatRequest,
    declining,
    declineConfirmOpen,
    openDeclineConfirm,
    closeDeclineConfirm,
    declineChatRequest,
    leavingPrivateChat,
    privateLeaveConfirmOpen,
    openPrivateLeaveConfirm,
    closePrivateLeaveConfirm,
    confirmLeavePrivateChat,
    banStatus,
    coHostIds,
    hostId,
    isHostViewer,
    canModerate,
    myCoHostInvitePending,
    acceptingCoHost,
    acceptCoHostInvite,
    decliningCoHost,
    declineCoHostInvite,
    moderationTargetUid,
    openModerationSheet,
    closeModerationSheet,
    kickConfirmUid,
    openKickConfirm,
    closeKickConfirm,
    kicking,
    confirmKick,
    banTargetUid,
    openBanModal,
    closeBanModal,
    banning,
    confirmBan,
  };
};
