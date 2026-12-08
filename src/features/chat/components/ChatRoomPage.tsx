import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { EmptyState } from '../../../core/components/EmptyState.tsx';
import { ConfirmModal } from '../../../core/components/ConfirmModal.tsx';
import { ROUTES } from '../../../core/routes/routes.ts';
import { formatMessageDayLabel } from '../../../core/utils/formatRelativeTime.ts';
import { copyToClipboard } from '../../../core/utils/copyToClipboard.ts';
import { mediaService, MediaValidationError } from '../../../core/services/mediaService.ts';
import { useChatRoom } from '../hooks/useChatRoom.ts';
import { useMessageGestures } from '../hooks/useMessageGestures.ts';
import { useLongPress } from '../../../core/hooks/useLongPress.ts';
import { useVoiceRecorder, VoiceRecorderErrorKey } from '../hooks/useVoiceRecorder.ts';
import { MessageActionsSheet } from './MessageActionsSheet.tsx';
import { AttachMenuSheet } from './AttachMenuSheet.tsx';
import { ChatPrivateSettingsSheet } from './ChatPrivateSettingsSheet.tsx';
import { ChatRequestSheet } from './ChatRequestSheet.tsx';
import { ChatCoHostInviteBanner } from './ChatCoHostInviteBanner.tsx';
import { ChatModerationSheet } from './ChatModerationSheet.tsx';
import { BanDurationModal } from './BanDurationModal.tsx';
import { VoiceMessageBubble, formatDuration } from './VoiceMessageBubble.tsx';
import { ChatMessage } from '../types/chat.types.ts';
import { PublicUserProfile } from '../../../core/services/userProfileService.ts';
import { useCommunityPresence } from '../../communities/index.ts';

interface MessageBubbleProps {
  message: ChatMessage;
  profile?: PublicUserProfile;
  isOwn: boolean;
  /** Never true for private chats — "host" has no meaning in a 1-on-1 DM. */
  isHost: boolean;
  /** Never true for private chats — co-host has no meaning in a 1-on-1 DM. */
  isCoHost: boolean;
  coHostBadgeLabel: string;
  dir: 'rtl' | 'ltr';
  onAvatarClick?: () => void;
  /** Whether the CURRENT viewer (host/co-host) may moderate THIS message's sender — see ChatRoomPage's per-message eligibility check. */
  canModerate: boolean;
  onAvatarLongPress: () => void;
  onLongPress: () => void;
  onSwipeReply: () => void;
  onQuoteClick: () => void;
  isVoicePlaying: boolean;
  onToggleVoicePlay: () => void;
  onVoicePlaybackEnded: () => void;
  onImageClick: () => void;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  profile,
  isOwn,
  isHost,
  isCoHost,
  coHostBadgeLabel,
  dir,
  onAvatarClick,
  canModerate,
  onAvatarLongPress,
  onLongPress,
  onSwipeReply,
  onQuoteClick,
  isVoicePlaying,
  onToggleVoicePlay,
  onVoicePlaybackEnded,
  onImageClick,
}) => {
  const { t } = useLocale();
  const displayName = isOwn ? t.chatYouLabel : profile?.displayName || profile?.username || '';
  const { offsetX, isRevealing, handlers } = useMessageGestures({ onLongPress, onSwipeReply, dir });
  // Always called (rules of hooks), but its handlers are only actually wired
  // onto the avatar button below when `canModerate` — otherwise the plain
  // `onAvatarClick` alone stays wired, so a long hold on an avatar the
  // viewer has no moderation power over never swallows the following click
  // (see useLongPress's own note on why the timer, not just the callback,
  // must be gated).
  const { handlers: avatarLongPressHandlers } = useLongPress({ onLongPress: onAvatarLongPress, onClick: onAvatarClick });

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
      {/* Sized to fit the avatar+bubble group (not the full row), so the
          reply icon below anchors right next to it regardless of which side
          justify-start/end puts the group on. */}
      <div className="relative">
        {/* Reply icon — revealed in the space the bubble vacates as it's dragged away (design ب). */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-6.5 h-6.5 rounded-full bg-elevated border border-subtle flex items-center justify-center transition-opacity"
          style={{
            opacity: Math.min(Math.abs(offsetX) / 56, 1),
            ...(dir === 'rtl' ? { right: 0 } : { left: 0 }),
          }}
        >
          <svg className="w-3.5 h-3.5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 14 4 9 9 4" />
            <path d="M20 20v-7a4 4 0 0 0-4-4H4" />
          </svg>
        </div>

        <div
          className={`flex gap-2 items-start ${isOwn ? 'flex-row-reverse' : ''}`}
          style={{ transform: `translateX(${offsetX}px)`, transition: isRevealing ? 'none' : 'transform 0.2s ease-out' }}
        >
          <button
            type="button"
            {...(canModerate ? avatarLongPressHandlers : { onClick: onAvatarClick })}
            disabled={!onAvatarClick}
            aria-label={displayName}
            className="w-8 h-8 rounded-full bg-elevated border border-subtle overflow-hidden shrink-0 flex items-center justify-center text-[11px] font-bold text-secondary disabled:cursor-default cursor-pointer"
          >
            {profile?.avatarUrl ? (
              <img src={profile.avatarUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              displayName.charAt(0)
            )}
          </button>
          <div className={`flex flex-col gap-1 max-w-[74vw] sm:max-w-[74%]`} {...handlers}>
            <div className={`flex items-center gap-1.5 ${isOwn ? 'flex-row-reverse' : ''}`}>
              <span className="text-[11px] font-bold text-secondary">{displayName}</span>
              {!isOwn && (
                <span className="px-1.5 py-0.5 rounded-lg bg-surface border border-subtle text-accent text-[9px] font-extrabold">
                  LV{typeof profile?.level === 'number' ? profile.level : 1}
                </span>
              )}
              {isCoHost && (
                <span className="px-1.5 py-0.5 rounded-md bg-badge-blue text-white text-[9px] font-extrabold">
                  {coHostBadgeLabel}
                </span>
              )}
              {isHost && (
                <span className="px-1.5 py-0.5 rounded-md bg-gold text-gold-contrast text-[9px] font-extrabold">
                  {t.chatHostLabel}
                </span>
              )}
            </div>
            {message.kind === 'image' && message.imageUrl ? (
              <button
                type="button"
                onClick={onImageClick}
                className="p-1 rounded-xl bg-elevated border border-subtle max-w-[190px] block cursor-pointer"
              >
                <img src={message.imageUrl} alt="" className="rounded-lg max-h-56 w-full object-cover" />
              </button>
            ) : message.kind === 'image' ? (
              // Local upload in progress — no imageUrl yet (see addUploadingPlaceholder).
              <div className="w-[140px] h-[100px] rounded-xl bg-elevated border border-subtle flex items-center justify-center">
                <Spinner size="sm" />
              </div>
            ) : (
              <div
                className={`rounded-xl px-3 py-2 text-sm leading-relaxed break-words ${
                  isOwn ? 'bg-accent text-page' : 'bg-elevated border border-subtle text-white'
                }`}
              >
                {message.replyToId && (
                  <button
                    type="button"
                    onClick={onQuoteClick}
                    className={`block w-full text-start rounded-md ps-2 pe-1.5 py-1 mb-1.5 border-s-2.5 cursor-pointer ${
                      isOwn ? 'bg-page/15 border-page/40' : 'bg-black/25 border-accent'
                    }`}
                  >
                    <b className={`block text-[10px] font-bold ${isOwn ? 'text-page/90' : 'text-accent'}`}>
                      {message.replyToSenderName}
                    </b>
                    <span className={`block text-[11px] truncate ${isOwn ? 'text-page/70' : 'text-secondary'}`}>
                      {message.replyToText}
                    </span>
                  </button>
                )}
                {message.kind === 'audio' && message.audioUrl ? (
                  <VoiceMessageBubble
                    audioUrl={message.audioUrl}
                    durationSec={message.durationSec || 0}
                    isOwn={isOwn}
                    isPlaying={isVoicePlaying}
                    onTogglePlay={onToggleVoicePlay}
                    onPlaybackEnded={onVoicePlaybackEnded}
                  />
                ) : message.kind === 'audio' ? (
                  // Local upload in progress — no audioUrl yet (see addUploadingPlaceholder).
                  <div className="flex items-center gap-2 min-w-[100px]">
                    <Spinner size="sm" />
                  </div>
                ) : (
                  message.text
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const ChatRoomPage: React.FC = () => {
  const { communityId, chatId } = useParams<{ communityId: string; chatId: string }>();
  const navigate = useNavigate();
  const { t, dir, locale } = useLocale();
  const { showToastKey } = useToast();

  // Heartbeat only — actively chatting is a clear activity signal, no
  // online-members UI needed here (see OnlineMembersPage).
  useCommunityPresence(communityId, { heartbeat: true, loadList: false });

  const {
    chat,
    loading,
    error,
    refetch,
    messages,
    profiles,
    currentUserId,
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
    sendImageMessage,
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
  } = useChatRoom(communityId, chatId);

  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [actionsMessage, setActionsMessage] = useState<ChatMessage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ChatMessage | null>(null);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const [lightboxImageUrl, setLightboxImageUrl] = useState<string | null>(null);
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [privateSettingsOpen, setPrivateSettingsOpen] = useState(false);
  const backgroundInputRef = useRef<HTMLInputElement>(null);

  const handleVoiceRecorderError = (key: VoiceRecorderErrorKey) => showToastKey(key, 'error');

  const handleVoiceRecorded = async (audioBlob: Blob, durationSec: number) => {
    const placeholderId = addUploadingPlaceholder('audio');
    try {
      const audioUrl = await mediaService.uploadAudio(audioBlob);
      removeUploadingPlaceholder(placeholderId);
      await sendVoiceMessage(audioUrl, durationSec);
    } catch (err) {
      removeUploadingPlaceholder(placeholderId);
      console.error('Voice message upload failed:', err);
      if (err instanceof MediaValidationError) {
        showToastKey(err.translationKey, 'error');
      } else {
        showToastKey('chatSendError', 'error');
      }
    }
  };

  const voiceRecorder = useVoiceRecorder({ onSend: handleVoiceRecorded, onError: handleVoiceRecorderError });

  const handleSelectGalleryImage = () => {
    setAttachMenuOpen(false);
    galleryInputRef.current?.click();
  };

  const handleGalleryFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (galleryInputRef.current) galleryInputRef.current.value = '';
    if (!file) return;

    const placeholderId = addUploadingPlaceholder('image');
    try {
      const imageUrl = await mediaService.uploadImage(file, 'chat_images');
      removeUploadingPlaceholder(placeholderId);
      await sendImageMessage(imageUrl);
    } catch (err) {
      removeUploadingPlaceholder(placeholderId);
      console.error('Image message upload failed:', err);
      if (err instanceof MediaValidationError) {
        showToastKey(err.translationKey, 'error');
      } else {
        showToastKey('chatSendError', 'error');
      }
    }
  };

  const handleCopyText = async (text: string) => {
    setActionsMessage(null);
    const ok = await copyToClipboard(text);
    showToastKey(ok ? 'chatTextCopied' : 'chatCopyTextError', ok ? 'success' : 'error');
  };

  const handleRequestDelete = () => {
    setDeleteTarget(actionsMessage);
    setActionsMessage(null);
  };

  const handleConfirmDelete = async () => {
    const target = deleteTarget;
    setDeleteTarget(null);
    if (target) await deleteMessage(target.id);
  };

  const handlePrivateBackgroundChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (backgroundInputRef.current) backgroundInputRef.current.value = '';
    if (!file) return;

    try {
      const url = await mediaService.uploadImage(file, 'chat_private_backgrounds');
      const ok = await updateMyBackgroundUrl(url);
      showToastKey(ok ? 'chatWallpaperUpdateSuccess' : 'chatBackgroundUpdateError', ok ? 'success' : 'error');
    } catch (err: unknown) {
      console.error('Private chat background upload failed:', err);
      if (err instanceof MediaValidationError) {
        showToastKey(err.translationKey, 'error');
      } else {
        showToastKey('chatBackgroundUpdateError', 'error');
      }
    }
  };

  const handleConfirmLeavePrivateChat = async () => {
    const ok = await confirmLeavePrivateChat();
    if (ok && communityId) {
      navigate(ROUTES.COMMUNITY_MY_CHATS(communityId), { replace: true });
    }
  };

  const handleDeclineChatRequest = async () => {
    const ok = await declineChatRequest();
    if (ok && communityId) {
      navigate(ROUTES.COMMUNITY_MY_CHATS(communityId), { replace: true });
    }
  };

  const isPrivate = chat?.type === 'private';
  const otherParticipantId = isPrivate ? chat?.participants?.find((p) => p !== currentUserId) : undefined;
  const otherParticipant = otherParticipantId ? profiles.get(otherParticipantId) : undefined;
  const headerTitle = isPrivate
    ? otherParticipant?.displayName || otherParticipant?.username || ''
    : chat
    ? `${chat.name} (${chat.membersCount})`
    : '';
  // Private chats use the current user's own personal wallpaper (members/{uid}
  // doc, never shared with the other participant); public chats keep the
  // shared chat.coverUrl (see CLAUDE.md decision #12).
  const roomBackgroundUrl = isPrivate ? myBackgroundUrl : chat?.coverUrl;

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const topSentinelRef = useRef<HTMLDivElement | null>(null);

  const lastMessageId = messages[messages.length - 1]?.id;
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [lastMessageId]);

  // `h-dvh` on the room's root (see below) already keeps the composer above
  // the on-screen keyboard once the browser recomputes the dynamic viewport
  // height, but a shrinking scroll container doesn't itself re-clamp to the
  // bottom — this keeps the latest messages actually in view above the
  // input, not just visible-but-scrolled-up, on every resize the keyboard
  // opening/closing causes (visualViewport, not window, since only it fires
  // for on-screen-keyboard-driven size changes on most mobile browsers).
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    const handleViewportResize = () => {
      bottomRef.current?.scrollIntoView({ block: 'end' });
    };

    viewport.addEventListener('resize', handleViewportResize);
    return () => viewport.removeEventListener('resize', handleViewportResize);
  }, []);

  useEffect(() => {
    const node = topSentinelRef.current;
    const root = scrollContainerRef.current;
    if (!node || !root) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadOlderMessages();
        }
      },
      { root, rootMargin: '150px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [loadOlderMessages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend();
  };

  /** No-op if the original isn't currently loaded — never fetches extra pages to find it. */
  const handleQuoteClick = (replyToId: string) => {
    document.getElementById(`chat-message-${replyToId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="h-dvh bg-page text-white flex flex-col select-none" dir={dir}>
      <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md px-4 py-3.5 border-b border-subtle flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={() => communityId && navigate(ROUTES.COMMUNITY_MY_CHATS(communityId), { replace: true })}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 text-white/90 hover:text-white transition-colors cursor-pointer"
          aria-label={t.chatBackToMyChatsAria}
        >
          <svg className="w-5 h-5 stroke-[2.2]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <h1 className="text-base font-semibold text-white tracking-wide truncate px-2">
          {headerTitle}
        </h1>

        <button
          type="button"
          onClick={() => {
            if (isPrivate) {
              setPrivateSettingsOpen(true);
            } else if (communityId && chatId) {
              navigate(ROUTES.COMMUNITY_CHAT_INFO(communityId, chatId));
            }
          }}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 text-white/90 hover:text-white transition-colors cursor-pointer"
          aria-label={t.chatSettingsAria}
        >
          <svg className="w-5 h-5 stroke-[2]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </button>
      </header>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <Spinner size="lg" />
        </div>
      ) : error || !chat ? (
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-sm">
            <ErrorState message={error || t.chatRoomLoadError} onRetry={refetch} />
          </div>
        </div>
      ) : banStatus ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 p-6 text-center">
          <div className="w-16 h-16 rounded-full bg-danger/15 border border-danger/30 flex items-center justify-center text-danger">
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="4.9" y1="4.9" x2="19.1" y2="19.1" />
            </svg>
          </div>
          <h2 className="text-white text-base font-bold">{t.chatBannedScreenTitle}</h2>
          <p className="text-secondary text-sm">
            {[
              t.chatBannedHoursRemainingPrefix,
              Math.max(1, Math.ceil((banStatus.bannedUntil - Date.now()) / 3600000)),
              t.chatBannedHoursRemainingSuffix,
            ]
              .filter(Boolean)
              .join(' ')}
          </p>
        </div>
      ) : (
        <>
          {myCoHostInvitePending && (
            <ChatCoHostInviteBanner
              accepting={acceptingCoHost}
              declining={decliningCoHost}
              onAccept={acceptCoHostInvite}
              onDecline={declineCoHostInvite}
            />
          )}
          <div className="relative flex-1 min-h-0">
            {roomBackgroundUrl && (
              <div className="absolute inset-0 pointer-events-none">
                <img src={roomBackgroundUrl} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-page/70" />
              </div>
            )}

            <main
              ref={scrollContainerRef}
              className={`absolute inset-0 overflow-y-auto px-4 py-3 flex flex-col gap-3 ${
                roomBackgroundUrl ? '' : 'bg-gradient-to-b from-surface/40 to-page'
              }`}
            >
            {(hasMoreOlder || loadingOlder) && (
              <div ref={topSentinelRef} className="flex items-center justify-center py-2">
                {loadingOlder && <Spinner size="sm" />}
              </div>
            )}

            {messages.length === 0 ? (
              <div className="flex-1 flex items-center justify-center">
                <EmptyState title={t.chatNoMessagesYet} description={t.chatNoMessagesYetDesc} />
              </div>
            ) : (
              messages.map((message, index) => {
                const prev = messages[index - 1];
                const showDaySeparator =
                  !prev || formatMessageDayLabel(prev.createdAt, locale) !== formatMessageDayLabel(message.createdAt, locale);

                return (
                  <React.Fragment key={message.id}>
                    {showDaySeparator && (
                      <div className="text-center text-[10.5px] text-muted py-1">
                        {formatMessageDayLabel(message.createdAt, locale)}
                      </div>
                    )}
                    {message.kind === 'system' ? (
                      <div className="text-center my-1">
                        <span className="inline-block bg-elevated/50 text-secondary text-[11px] px-3.5 py-1.5 rounded-full">
                          {message.text}
                        </span>
                      </div>
                    ) : (
                    <div id={`chat-message-${message.id}`}>
                      <MessageBubble
                        message={message}
                        profile={profiles.get(message.senderId)}
                        isOwn={message.senderId === currentUserId}
                        isHost={!isPrivate && message.senderId === hostId}
                        isCoHost={!isPrivate && coHostIds.has(message.senderId)}
                        coHostBadgeLabel={t.chatCoHostBadgeLabel}
                        dir={dir}
                        onAvatarClick={
                          message.senderId === currentUserId || !communityId
                            ? undefined
                            : () => navigate(ROUTES.COMMUNITY_MEMBER(communityId, message.senderId))
                        }
                        canModerate={
                          canModerate &&
                          !isPrivate &&
                          message.senderId !== currentUserId &&
                          message.senderId !== hostId &&
                          (isHostViewer || !coHostIds.has(message.senderId))
                        }
                        onAvatarLongPress={() => openModerationSheet(message.senderId)}
                        onLongPress={() => setActionsMessage(message)}
                        onSwipeReply={() => startReply(message)}
                        onQuoteClick={() => message.replyToId && handleQuoteClick(message.replyToId)}
                        isVoicePlaying={playingMessageId === message.id}
                        onToggleVoicePlay={() => setPlayingMessageId((prev) => (prev === message.id ? null : message.id))}
                        onVoicePlaybackEnded={() => setPlayingMessageId((prev) => (prev === message.id ? null : prev))}
                        onImageClick={() => message.imageUrl && setLightboxImageUrl(message.imageUrl)}
                      />
                    </div>
                    )}
                  </React.Fragment>
                );
              })
            )}

            <div ref={bottomRef} />
            </main>

            {voiceRecorder.isRecording && (
              <div className="absolute inset-0 z-20 bg-page/95 flex flex-col items-center justify-center gap-5">
                <div className="text-white text-3xl font-extrabold tracking-wider flex items-center gap-2">
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-danger" />
                  {formatDuration(voiceRecorder.elapsedSec)}
                </div>
                <div
                  className={`w-22 h-22 rounded-full flex items-center justify-center text-page transition-colors ring-[12px] ${
                    voiceRecorder.isCancelling ? 'bg-danger ring-danger/10' : 'bg-accent ring-accent/10'
                  }`}
                >
                  <svg className="w-9.5 h-9.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="9" y="2" width="6" height="12" rx="3" />
                    <path d="M5 10v2a7 7 0 0 0 14 0v-2" />
                    <line x1="12" y1="19" x2="12" y2="22" />
                  </svg>
                </div>
                <p className="text-secondary text-[12.5px]">
                  {voiceRecorder.isCancelling ? t.chatRecordingSwipeToCancel : t.chatRecordingReleaseToSend}
                </p>
                <div className={`flex items-center gap-1.5 text-[12px] ${voiceRecorder.isCancelling ? 'text-danger font-bold' : 'text-danger'}`}>
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14H6L5 6" />
                  </svg>
                  {t.chatRecordingSwipeToCancel}
                </div>
              </div>
            )}
          </div>

          {isPendingForMe ? (
            <ChatRequestSheet
              accepting={accepting}
              onAccept={acceptChatRequest}
              declining={declining}
              onDecline={openDeclineConfirm}
            />
          ) : (
          <>
          {replyTarget && (
            <div className="shrink-0 bg-surface border-t border-subtle px-3 py-2 flex items-center gap-2.5">
              <div className="w-[2.5px] self-stretch bg-accent rounded-full shrink-0" />
              <div className="flex-1 min-w-0 text-start">
                <b className="block text-accent text-[11px] font-bold truncate">
                  {t.chatReplyingToPrefix}{' '}
                  {replyTarget.senderId === currentUserId
                    ? t.chatYouLabel
                    : profiles.get(replyTarget.senderId)?.displayName || profiles.get(replyTarget.senderId)?.username || ''}
                </b>
                <span className="block text-secondary text-[11.5px] truncate">{replyTarget.text}</span>
              </div>
              <button
                type="button"
                onClick={cancelReply}
                aria-label={t.chatCancelReplyAria}
                className="text-secondary hover:text-white text-lg leading-none shrink-0 cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="shrink-0 border-t border-subtle bg-surface px-3 py-2.5 flex items-center gap-2.5"
          >
            <button
              type="button"
              onClick={() => setAttachMenuOpen(true)}
              aria-label={t.chatAttachMenuAria}
              className="text-secondary/40 hover:text-secondary text-2xl font-light select-none shrink-0 leading-none cursor-pointer transition-colors"
            >
              +
            </button>
            <input
              type="file"
              ref={galleryInputRef}
              onChange={handleGalleryFileChange}
              accept="image/*"
              className="hidden"
            />

            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder={t.chatMessagePlaceholder}
              disabled={sending}
              maxLength={2000}
              className="flex-1 min-w-0 bg-elevated border border-subtle rounded-full px-3.5 py-2 text-sm text-white outline-none focus:border-accent transition placeholder:text-muted disabled:opacity-60"
            />

            <svg className="w-5 h-5 text-secondary/40 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M8 14s1.5 2 4 2 4-2 4-2" />
              <line x1="9" y1="9" x2="9.01" y2="9" />
              <line x1="15" y1="9" x2="15.01" y2="9" />
            </svg>

            {/* Instant swap, no transition — same button slot, no flicker either way. */}
            {messageText.trim() ? (
              <button
                type="submit"
                disabled={sending}
                aria-label={t.chatSendBtnAria}
                className="w-8.5 h-8.5 rounded-full bg-accent hover:bg-accent-hover text-page flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-60"
              >
                <svg
                  className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <polyline points="14 6 20 12 14 18" />
                </svg>
              </button>
            ) : (
              <button
                type="button"
                aria-label={t.chatRecordVoiceAria}
                className="w-8.5 h-8.5 rounded-full bg-accent hover:bg-accent-hover text-page flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                {...voiceRecorder.handlers}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="2" width="6" height="12" rx="3" />
                  <path d="M5 10v2a7 7 0 0 0 14 0v-2" />
                  <line x1="12" y1="19" x2="12" y2="22" />
                </svg>
              </button>
            )}
          </form>
          </>
          )}
        </>
      )}

      <ConfirmModal
        isOpen={joinPromptOpen}
        title={t.chatJoinPromptTitle}
        description={t.chatJoinPromptDesc}
        isDestructive={false}
        isLoading={joining}
        onConfirm={confirmJoinAndSend}
        onClose={closeJoinPrompt}
      />

      <MessageActionsSheet
        isOpen={actionsMessage !== null}
        canCopy={actionsMessage?.kind === 'text'}
        canDelete={Boolean(
          actionsMessage &&
            actionsMessage.senderId === currentUserId &&
            !actionsMessage.id.startsWith('pending-') &&
            !actionsMessage.id.startsWith('uploading-')
        )}
        onCopy={() => actionsMessage && handleCopyText(actionsMessage.text)}
        onDelete={handleRequestDelete}
        onClose={() => setActionsMessage(null)}
      />

      <ConfirmModal
        isOpen={deleteTarget !== null}
        title={t.chatDeleteMessageConfirmTitle}
        description={t.chatDeleteMessageConfirmDesc}
        isDestructive={true}
        isLoading={deletingMessageId === deleteTarget?.id}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        isOpen={declineConfirmOpen}
        title={t.chatRequestDeclineConfirmTitle}
        description={t.chatRequestDeclineConfirmDesc}
        confirmLabel={t.chatRequestDeclineBtn}
        isDestructive={true}
        isLoading={declining}
        onConfirm={handleDeclineChatRequest}
        onClose={closeDeclineConfirm}
      />

      <AttachMenuSheet
        isOpen={attachMenuOpen}
        onSelectGallery={handleSelectGalleryImage}
        onClose={() => setAttachMenuOpen(false)}
      />

      <ChatModerationSheet
        isOpen={moderationTargetUid !== null}
        onKick={openKickConfirm}
        onBan={openBanModal}
        onClose={closeModerationSheet}
      />

      <ConfirmModal
        isOpen={kickConfirmUid !== null}
        title={t.chatKickConfirmTitle}
        description={[
          t.chatKickConfirmDescPrefix,
          kickConfirmUid ? profiles.get(kickConfirmUid)?.displayName || profiles.get(kickConfirmUid)?.username : undefined,
          t.chatKickConfirmDescSuffix,
        ]
          .filter(Boolean)
          .join(' ')}
        confirmLabel={t.chatKickAction}
        isDestructive
        isLoading={kicking}
        onConfirm={confirmKick}
        onClose={closeKickConfirm}
      />

      <BanDurationModal
        isOpen={banTargetUid !== null}
        description={[
          t.chatBanConfirmDescPrefix,
          banTargetUid ? profiles.get(banTargetUid)?.displayName || profiles.get(banTargetUid)?.username : undefined,
          t.chatBanConfirmDescSuffix,
        ]
          .filter(Boolean)
          .join(' ')}
        isLoading={banning}
        onConfirm={confirmBan}
        onClose={closeBanModal}
      />

      {isPrivate && (
        <>
          <input
            type="file"
            ref={backgroundInputRef}
            onChange={handlePrivateBackgroundChange}
            accept="image/*"
            className="hidden"
          />
          <ChatPrivateSettingsSheet
            isOpen={privateSettingsOpen}
            otherParticipantName={headerTitle}
            otherParticipantAvatarUrl={otherParticipant?.avatarUrl}
            pinned={myPinned}
            togglingPinned={togglingPinned}
            onTogglePinned={togglePinned}
            changingBackground={changingBackground}
            onChangeBackgroundClick={() => backgroundInputRef.current?.click()}
            onOpenLeaveConfirm={() => {
              setPrivateSettingsOpen(false);
              openPrivateLeaveConfirm();
            }}
            onClose={() => setPrivateSettingsOpen(false)}
          />
          <ConfirmModal
            isOpen={privateLeaveConfirmOpen}
            title={t.chatLeaveConversationConfirmTitle}
            description={t.chatLeaveConversationConfirmDesc}
            confirmLabel={t.chatLeaveConversationBtn}
            isDestructive={true}
            isLoading={leavingPrivateChat}
            onConfirm={handleConfirmLeavePrivateChat}
            onClose={closePrivateLeaveConfirm}
          />
        </>
      )}

      {lightboxImageUrl && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label={t.cancel}
            className="fixed inset-0 w-full h-full border-0 p-0 cursor-default"
            onClick={() => setLightboxImageUrl(null)}
          />
          <img src={lightboxImageUrl} alt="" className="relative max-w-full max-h-full object-contain rounded-lg" />
          <button
            type="button"
            onClick={() => setLightboxImageUrl(null)}
            aria-label={t.cancel}
            className="absolute top-4 end-4 w-9 h-9 rounded-full bg-black/60 flex items-center justify-center text-white cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};
