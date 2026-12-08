import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { EmptyState } from '../../../core/components/EmptyState.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { ConfirmModal } from '../../../core/components/ConfirmModal.tsx';
import { ROUTES } from '../../../core/routes/routes.ts';
import { useChatHub } from '../hooks/useChatHub.ts';
import { ChatHubRow } from './ChatHubRow.tsx';
import { ChatRowActionsSheet } from './ChatRowActionsSheet.tsx';
import { OnlineMembersBadge } from './OnlineMembersBadge.tsx';
import { useCommunityPresence } from '../../communities/index.ts';

export const ChatHubPage: React.FC = () => {
  const navigate = useNavigate();
  const { t, dir } = useLocale();

  const {
    communities,
    communitiesLoading,
    selectedCommunityId,
    setSelectedCommunityId,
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
  } = useChatHub();

  const { onlineMembers, onlineCount } = useCommunityPresence(selectedCommunityId || undefined, {
    heartbeat: true,
  });

  const openChat = (chatId: string) => {
    if (selectedCommunityId) navigate(ROUTES.COMMUNITY_CHAT_ROOM(selectedCommunityId, chatId));
  };

  const deleteTargetChat = chats.find((c) => c.id === deleteConfirmChatId);
  const isDeleteTargetPrivate = deleteTargetChat?.type === 'private';

  return (
    <div className="min-h-screen bg-page text-white flex flex-col select-none pb-16" dir={dir}>
      <header className="px-4 py-3.5 border-b border-subtle shrink-0">
        <h1 className="text-base font-semibold text-white tracking-wide text-center">
          {t.drawerMyChatsLabel}
        </h1>
      </header>

      {communitiesLoading ? (
        <div className="flex-1 flex items-center justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : communities.length === 0 ? (
        <div className="flex-1 flex items-center justify-center p-4">
          <EmptyState title={t.chatHubNoJoinedCommunities} description={t.chatHubNoJoinedCommunitiesDesc} />
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden" dir="ltr">
          {/* List column (physical inner side) */}
          <div className="flex-1 min-w-0 flex flex-col overflow-y-auto" dir={dir}>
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
              <div className="flex flex-col">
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
              </div>
            )}

            <div className="flex-1" />

            {selectedCommunityId && (
              <button
                type="button"
                onClick={() => navigate(ROUTES.COMMUNITY_CHATS(selectedCommunityId))}
                className="m-3.5 py-3 rounded-xl border border-accent text-accent text-sm font-extrabold text-center hover:bg-accent/10 transition cursor-pointer shrink-0"
              >
                {t.exploreChatsBtn}
              </button>
            )}
          </div>

          {/* Community Switcher Rail (physical outer side) */}
          <div className="w-16 shrink-0 border-l border-subtle flex flex-col items-center gap-3 py-4 overflow-y-auto">
            {communities.map((c) => {
              const isActive = c.id === selectedCommunityId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCommunityId(c.id)}
                  aria-label={c.name}
                  className={`w-11 h-11 rounded-xl overflow-hidden shrink-0 border-2 transition-colors cursor-pointer ${
                    isActive ? 'border-accent' : 'border-transparent'
                  }`}
                >
                  {c.iconUrl ? (
                    <img src={c.iconUrl} alt={c.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-elevated flex items-center justify-center text-xs font-bold text-secondary">
                      {c.name.charAt(0)}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {selectedCommunityId && (
        <OnlineMembersBadge
          count={onlineCount}
          avatarUrls={onlineMembers.map((m) => m.avatarUrl)}
          onClick={() => navigate(ROUTES.COMMUNITY_ONLINE_MEMBERS(selectedCommunityId))}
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
