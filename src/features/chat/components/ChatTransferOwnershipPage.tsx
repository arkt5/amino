import React, { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { EmptyState } from '../../../core/components/EmptyState.tsx';
import { ConfirmModal } from '../../../core/components/ConfirmModal.tsx';
import { useSafeGoBack } from '../../../core/hooks/useSafeGoBack.ts';
import { ROUTES } from '../../../core/routes/routes.ts';
import { useChatTransferOwnership } from '../hooks/useChatTransferOwnership.ts';
import { PublicUserProfile } from '../../../core/services/userProfileService.ts';

const MemberRow: React.FC<{ profile?: PublicUserProfile; onClick: () => void }> = ({ profile, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/[0.03] transition-colors cursor-pointer text-start"
  >
    <div className="w-11 h-11 rounded-full bg-elevated border border-subtle overflow-hidden shrink-0 flex items-center justify-center text-sm font-bold text-secondary">
      {profile?.avatarUrl ? (
        <img src={profile.avatarUrl} alt="" className="w-full h-full object-cover" />
      ) : (
        (profile?.displayName || profile?.username || '?').charAt(0)
      )}
    </div>
    <span className="text-sm font-semibold text-white truncate">
      {profile?.displayName || profile?.username || ''}
    </span>
  </button>
);

export const ChatTransferOwnershipPage: React.FC = () => {
  const { communityId, chatId } = useParams<{ communityId: string; chatId: string }>();
  const { t, dir } = useLocale();
  const goBack = useSafeGoBack(
    communityId && chatId ? ROUTES.COMMUNITY_CHAT_INFO(communityId, chatId) : ROUTES.DISCOVER
  );

  const {
    members,
    profiles,
    loading,
    loadingMore,
    hasMore,
    loadMore,
    error,
    refetch,
    targetUid,
    targetProfile,
    openConfirm,
    closeConfirm,
    transferring,
    confirmTransfer,
  } = useChatTransferOwnership(communityId, chatId);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { rootMargin: '200px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMore, hasMore]);

  const handleConfirmTransfer = async () => {
    const ok = await confirmTransfer();
    if (ok) goBack();
  };

  const confirmDesc = targetProfile
    ? [
        t.chatTransferOwnershipConfirmDescPrefix,
        targetProfile.displayName || targetProfile.username,
        t.chatTransferOwnershipConfirmDescSuffix,
      ]
        .filter(Boolean)
        .join(' ')
    : '';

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

        <h1 className="text-base font-semibold text-white tracking-wide">{t.chatTransferOwnershipTitle}</h1>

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
      ) : members.length === 0 && !hasMore ? (
        <div className="flex-1 flex items-center justify-center p-4">
          <EmptyState title={t.chatNoOtherMembersTitle} description={t.chatNoOtherMembersDesc} />
        </div>
      ) : (
        <main className="flex-1 flex flex-col pb-8">
          {members.map((member) => (
            <MemberRow
              key={member.uid}
              profile={profiles[member.uid]}
              onClick={() => openConfirm(member.uid)}
            />
          ))}

          {(hasMore || loadingMore) && (
            <div ref={sentinelRef} className="flex items-center justify-center py-4">
              {loadingMore && <Spinner size="sm" />}
            </div>
          )}
        </main>
      )}

      <ConfirmModal
        isOpen={targetUid !== null}
        title={t.chatTransferOwnershipConfirmTitle}
        description={confirmDesc}
        confirmLabel={t.chatTransferOwnershipLabel}
        isDestructive
        isLoading={transferring}
        onConfirm={handleConfirmTransfer}
        onClose={closeConfirm}
      />
    </div>
  );
};
