import React, { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { EmptyState } from '../../../core/components/EmptyState.tsx';
import { useSafeGoBack } from '../../../core/hooks/useSafeGoBack.ts';
import { ROUTES } from '../../../core/routes/routes.ts';
import { useCommunityMembers, CommunityMemberCard } from '../hooks/useCommunityMembers.ts';
import { CommunityMemberRow } from './CommunityMemberRow.tsx';

export const CommunityMembersPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, dir } = useLocale();
  const goBack = useSafeGoBack(id ? ROUTES.COMMUNITY(id) : ROUTES.DISCOVER);

  const {
    leaders,
    newMembers,
    allMembers,
    loading,
    error,
    refetch,
    loadingMore,
    hasMore,
    loadMoreAllMembers,
    currentUserId,
    followingIds,
    followPendingIds,
    toggleFollow,
  } = useCommunityMembers(id);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMoreAllMembers();
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMoreAllMembers, hasMore]);

  const showEmptyState = !loading && !error && newMembers.length === 0 && allMembers.length === 0 && !hasMore;

  const renderRow = (member: CommunityMemberCard) => (
    <CommunityMemberRow
      key={member.uid}
      member={member}
      communityId={id || ''}
      isCurrentUser={member.uid === currentUserId}
      isFollowing={followingIds.has(member.uid)}
      followPending={followPendingIds.has(member.uid)}
      onToggleFollow={() => toggleFollow(member.uid)}
    />
  );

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

        <h1 className="text-base font-semibold text-white tracking-wide">{t.drawerAllMembersLabel}</h1>

        <div className="w-9 h-9" />
      </header>

      <div className="px-4 pt-3 pb-1">
        <div className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-surface border border-subtle text-secondary">
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            disabled
            placeholder={t.memberSearchPlaceholder}
            className="flex-1 bg-transparent text-sm placeholder:text-secondary outline-none cursor-not-allowed"
          />
        </div>
      </div>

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
          {leaders.length > 0 && (
            <section>
              <h2 className="px-4 pt-3 pb-1 text-xs font-bold text-secondary">{t.membersSectionLeaders}</h2>
              {leaders.map(renderRow)}
            </section>
          )}

          {showEmptyState ? (
            <EmptyState title={t.noMembersYet} description={t.noMembersDesc} />
          ) : (
            <>
              {newMembers.length > 0 && (
                <section>
                  <h2 className="px-4 pt-3 pb-1 text-xs font-bold text-secondary">{t.membersSectionNew}</h2>
                  {newMembers.map(renderRow)}
                </section>
              )}

              {(allMembers.length > 0 || hasMore || loadingMore) && (
                <section>
                  <h2 className="px-4 pt-3 pb-1 text-xs font-bold text-secondary">{t.drawerAllMembersLabel}</h2>
                  {allMembers.map(renderRow)}

                  <div ref={sentinelRef} className="flex items-center justify-center py-4">
                    {loadingMore && <Spinner size="sm" />}
                  </div>
                </section>
              )}
            </>
          )}
        </main>
      )}
    </div>
  );
};
