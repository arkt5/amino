import React, { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { ConfirmModal } from '../../../core/components/ConfirmModal.tsx';
import { useSafeGoBack } from '../../../core/hooks/useSafeGoBack.ts';
import { ROUTES } from '../../../core/routes/routes.ts';
import { useChatCoHosts } from '../hooks/useChatCoHosts.ts';
import { PublicUserProfile } from '../../../core/services/userProfileService.ts';

const CurrentCoHostRow: React.FC<{
  profile?: PublicUserProfile;
  badgeLabel: string;
  removeAria: string;
  onRemove: () => void;
}> = ({ profile, badgeLabel, removeAria, onRemove }) => (
  <div className="w-full flex items-center gap-3 px-4 py-3">
    <button
      type="button"
      onClick={onRemove}
      aria-label={removeAria}
      className="w-7 h-7 rounded-full bg-elevated border border-subtle flex items-center justify-center text-secondary hover:text-danger hover:border-danger transition-colors cursor-pointer shrink-0"
    >
      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    </button>
    <div className="w-11 h-11 rounded-full bg-elevated border border-subtle overflow-hidden shrink-0 flex items-center justify-center text-sm font-bold text-secondary">
      {profile?.avatarUrl ? (
        <img src={profile.avatarUrl} alt="" className="w-full h-full object-cover" />
      ) : (
        (profile?.displayName || profile?.username || '?').charAt(0)
      )}
    </div>
    <div className="flex items-center gap-2 min-w-0">
      <span className="text-sm font-semibold text-white truncate">
        {profile?.displayName || profile?.username || ''}
      </span>
      <span className="px-1.5 py-0.5 rounded-full bg-badge-blue text-white text-[9px] font-extrabold shrink-0">
        {badgeLabel}
      </span>
    </div>
  </div>
);

const CandidateRow: React.FC<{ profile?: PublicUserProfile; onClick: () => void }> = ({ profile, onClick }) => (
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

const buildPersonDesc = (prefix: string, profile: PublicUserProfile | undefined, suffix: string) =>
  [prefix, profile?.displayName || profile?.username, suffix].filter(Boolean).join(' ');

export const ChatCoHostsPage: React.FC = () => {
  const { communityId, chatId } = useParams<{ communityId: string; chatId: string }>();
  const { t, dir } = useLocale();
  const goBack = useSafeGoBack(
    communityId && chatId ? ROUTES.COMMUNITY_CHAT_INFO(communityId, chatId) : ROUTES.DISCOVER
  );

  const {
    profiles,
    loading,
    loadingMore,
    hasMore,
    loadMore,
    error,
    refetch,
    currentCoHosts,
    inviteCandidates,
    inviteTargetUid,
    inviteTargetProfile,
    openInviteConfirm,
    closeInviteConfirm,
    inviting,
    confirmInvite,
    removeTargetUid,
    removeTargetProfile,
    openRemoveConfirm,
    closeRemoveConfirm,
    removing,
    confirmRemove,
  } = useChatCoHosts(communityId, chatId);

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

        <h1 className="text-base font-semibold text-white tracking-wide">{t.chatCoHostsLabel}</h1>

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
      ) : (
        <main className="flex-1 flex flex-col pb-8">
          <h3 className="text-secondary text-xs font-bold px-4 pt-4 pb-1.5">
            {t.chatCoHostsCurrentSectionLabel} ({currentCoHosts.length})
          </h3>
          {currentCoHosts.length === 0 ? (
            <p className="px-4 pb-3 text-xs text-secondary">{t.chatCoHostsEmptyTitle}</p>
          ) : (
            currentCoHosts.map((member) => (
              <CurrentCoHostRow
                key={member.uid}
                profile={profiles[member.uid]}
                badgeLabel={t.chatCoHostBadgeLabel}
                removeAria={t.chatCoHostRemoveAria}
                onRemove={() => openRemoveConfirm(member.uid)}
              />
            ))
          )}

          <h3 className="text-secondary text-xs font-bold px-4 pt-4 pb-1.5 border-t border-subtle mt-2">
            {t.chatInfoMembersSectionLabel} ({inviteCandidates.length})
          </h3>
          {inviteCandidates.map((member) => (
            <CandidateRow
              key={member.uid}
              profile={profiles[member.uid]}
              onClick={() => openInviteConfirm(member.uid)}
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
        isOpen={inviteTargetUid !== null}
        title={t.chatCoHostInviteConfirmTitle}
        description={buildPersonDesc(
          t.chatCoHostInviteConfirmDescPrefix,
          inviteTargetProfile,
          t.chatCoHostInviteConfirmDescSuffix
        )}
        confirmLabel={t.chatCoHostInviteConfirmTitle}
        isDestructive={false}
        isLoading={inviting}
        onConfirm={confirmInvite}
        onClose={closeInviteConfirm}
      />

      <ConfirmModal
        isOpen={removeTargetUid !== null}
        title={t.chatCoHostRemoveConfirmTitle}
        description={buildPersonDesc(
          t.chatCoHostRemoveConfirmDescPrefix,
          removeTargetProfile,
          t.chatCoHostRemoveConfirmDescSuffix
        )}
        confirmLabel={t.chatCoHostRemoveAria}
        isDestructive
        isLoading={removing}
        onConfirm={confirmRemove}
        onClose={closeRemoveConfirm}
      />
    </div>
  );
};
