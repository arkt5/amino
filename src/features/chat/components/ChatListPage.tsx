import React, { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { EmptyState } from '../../../core/components/EmptyState.tsx';
import { useSafeGoBack } from '../../../core/hooks/useSafeGoBack.ts';
import { ROUTES } from '../../../core/routes/routes.ts';
import { formatRelativeTime } from '../../../core/utils/formatRelativeTime.ts';
import { useChatList } from '../hooks/useChatList.ts';
import { ChatEntity } from '../types/chat.types.ts';

const ChatCard: React.FC<{ chat: ChatEntity; onClick: () => void }> = ({ chat, onClick }) => {
  const { t, locale } = useLocale();

  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-xl bg-surface border border-subtle overflow-hidden shadow-md text-start cursor-pointer"
    >
      <div className="h-20 relative bg-gradient-to-br from-elevated to-surface">
        {chat.coverUrl && (
          <img src={chat.coverUrl} alt={chat.name} className="w-full h-full object-cover" />
        )}
        <div className="absolute top-1.5 end-1.5 w-7 h-7 rounded-full bg-surface border-2 border-surface overflow-hidden flex items-center justify-center">
          {chat.iconUrl ? (
            <img src={chat.iconUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-elevated flex items-center justify-center text-[10px] font-bold text-accent">
              {chat.name.charAt(0)}
            </div>
          )}
        </div>
      </div>
      <div className="p-2.5">
        <p className="text-xs font-bold text-white truncate">{chat.name}</p>
        <div className="flex items-center justify-between mt-1 text-secondary">
          <span className="text-[11px] font-semibold">
            {chat.membersCount} {t.communityMemberCount}
          </span>
          <span className="text-[10px]">{formatRelativeTime(chat.lastMessageAt, locale)}</span>
        </div>
      </div>
    </button>
  );
};

export const ChatListPage: React.FC = () => {
  const { id: communityId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, dir } = useLocale();
  const goBack = useSafeGoBack(communityId ? ROUTES.COMMUNITY(communityId) : ROUTES.DISCOVER);

  const { chats, loading, error, refetch, loadingMore, hasMore, loadMore } = useChatList(communityId);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMore, hasMore]);

  return (
    <div className="min-h-screen bg-page text-white flex flex-col select-none relative pb-24" dir={dir}>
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

        <h1 className="text-base font-semibold text-white tracking-wide">{t.tabPublicChats}</h1>

        <div className="w-9 h-9" />
      </header>

      {loading ? (
        <div className="flex-1 flex items-center justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : error ? (
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-sm">
            <ErrorState message={error} onRetry={refetch} />
          </div>
        </div>
      ) : chats.length === 0 && !hasMore ? (
        <div className="flex-1 flex items-center justify-center">
          <EmptyState title={t.noChatsYet} description={t.noChatsYetDesc} />
        </div>
      ) : (
        <main className="flex-1 px-4 py-3">
          <div className="grid grid-cols-2 gap-3">
            {chats.map((chat) => (
              <ChatCard
                key={chat.id}
                chat={chat}
                onClick={() => {
                  if (communityId) navigate(ROUTES.COMMUNITY_CHAT_ROOM(communityId, chat.id));
                }}
              />
            ))}
          </div>

          {(hasMore || loadingMore) && (
            <div ref={sentinelRef} className="flex items-center justify-center py-4">
              {loadingMore && <Spinner size="sm" />}
            </div>
          )}
        </main>
      )}

      {communityId && (
        <button
          type="button"
          onClick={() => navigate(ROUTES.COMMUNITY_CHAT_CREATE(communityId))}
          aria-label={t.chatCreateTitle}
          className="fixed bottom-20 start-5 z-30 w-13 h-13 rounded-full bg-accent hover:bg-accent-hover active:bg-accent-active text-page flex items-center justify-center shadow-lg shadow-accent/20 transition-colors cursor-pointer"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      )}
    </div>
  );
};
