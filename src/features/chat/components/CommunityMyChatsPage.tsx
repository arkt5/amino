import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { EmptyState } from '../../../core/components/EmptyState.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { ConfirmModal } from '../../../core/components/ConfirmModal.tsx';
import { useSafeGoBack } from '../../../core/hooks/useSafeGoBack.ts';
import { ROUTES } from '../../../core/routes/routes.ts';
import { useChatHub } from '../hooks/useChatHub.ts';
import { ChatHubRow } from './ChatHubRow.tsx';
import { ChatRowActionsSheet } from './ChatRowActionsSheet.tsx';
import { OnlineMembersBadge } from './OnlineMembersBadge.tsx';
import { useCommunityPresence } from '../../communities/index.ts';

export const CommunityMyChatsPage: React.FC = () => {
  const { id: communityId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, dir } = useLocale();
  const goBack = useSafeGoBack(communityId ? ROUTES.COMMUNITY(communityId) : ROUTES.DISCOVER);

  const {
    chats,
    pinnedChatIds,
    profiles,
    chatsLoading,
    chatsError,
    refetch,
    currentUserId,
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
  } = useChatHub(communityId);
  const { onlineMembers, onlineCount } = useCommunityPresence(communityId, { heartbeat: true });

  const deleteTargetChat = chats.find((c) => c.id === deleteConfirmChatId);
  const isDeleteTargetPrivate = deleteTargetChat?.type === 'private';

  const openChat = (chatId: string) => {
    if (communityId) navigate(ROUTES.COMMUNITY_CHAT_ROOM(communityId, chatId));
  };

  return (
    <div className="min-h-screen bg-page text-white flex flex-col select-none" dir={dir}>
      <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md px-4 py-3.5 border-b border-subtle flex items-center justify-between">
        <button
          type="button"
          onClick={goBack}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 text-white/90 hover:text-white transition-colors cursor-pointer"
          aria-label={t.goBack}
        >
          <svg
            className={`w-6 h-6 stroke-[2.2] ${dir === 'rtl' ? '' : 'rotate-180'}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        <h1 className="text-base font-semibold text-white tracking-wide">
          {t.drawerMyChatsLabel}
        </h1>

        <div className="w-9 h-9" />
      </header>

      {chatsLoading ? (
        <div className="flex-1 flex items-center justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : chatsError ? (
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-sm">
            <ErrorState onRetry={refetch} />
          </div>
        </div>
      ) : chats.length === 0 ? (
        <div className="flex-1 flex items-center justify-center p-4">
          <EmptyState title={t.noMyChatsYet} description={t.noMyChatsYetDesc} />
        </div>
      ) : (
        <main className="flex-1 flex flex-col pb-8">
          {chats.map((chat) => (
            <ChatHubRow
              key={chat.id}
              chat={chat}
              otherParticipant={
                chat.type === 'private'
                  ? profiles.get(chat.participants?.find((p) => p !== currentUserId) || '')
                  : undefined
              }
              onClick={() => openChat(chat.id)}
              onLongPress={() => openRowActions(chat.id)}
            />
          ))}
        </main>
      )}

      {communityId && (
        <OnlineMembersBadge
          count={onlineCount}
          avatarUrls={onlineMembers.map((m) => m.avatarUrl)}
          onClick={() => navigate(ROUTES.COMMUNITY_ONLINE_MEMBERS(communityId))}
        />
      )}

      <ChatRowActionsSheet
        isOpen={actionsChatId !== null}
        isPinned={actionsChatId !== null && pinnedChatIds.has(actionsChatId)}
        togglingPinned={togglingPinnedChatId === actionsChatId}
        onTogglePinned={() => actionsChatId && toggleChatPinned(actionsChatId)}
        onDelete={() => actionsChatId && openDeleteConfirm(actionsChatId)}
        onClose={closeRowActions}
      />

      <ConfirmModal
        isOpen={deleteConfirmChatId !== null}
        title={isDeleteTargetPrivate ? t.chatLeaveConversationConfirmTitle : t.chatLeaveConfirmTitle}
        description={isDeleteTargetPrivate ? t.chatLeaveConversationConfirmDesc : t.chatLeaveConfirmDesc}
        isDestructive
        isLoading={deletingChatId === deleteConfirmChatId}
        onConfirm={confirmDeleteChat}
        onClose={closeDeleteConfirm}
      />
    </div>
  );
};
