import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { EmptyState } from '../../../core/components/EmptyState.tsx';
import { useSafeGoBack } from '../../../core/hooks/useSafeGoBack.ts';
import { ROUTES } from '../../../core/routes/routes.ts';
import { useCommunityPresence } from '../hooks/useCommunityPresence.ts';
import { CommunityMemberCard } from '../hooks/useCommunityMembers.ts';
import { MemberFollowButton } from './MemberFollowButton.tsx';

const OnlineMemberRow: React.FC<{
  member: CommunityMemberCard;
  communityId: string;
  isCurrentUser: boolean;
  isFollowing: boolean;
  followPending: boolean;
  onToggleFollow: () => void;
}> = ({ member, communityId, isCurrentUser, isFollowing, followPending, onToggleFollow }) => {
  const navigate = useNavigate();
  const { t } = useLocale();

  return (
    <button
      type="button"
      onClick={() => navigate(ROUTES.COMMUNITY_MEMBER(communityId, member.uid))}
      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/[0.03] transition-colors cursor-pointer text-start"
    >
      <div className="relative shrink-0">
        <div className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center bg-elevated border border-subtle">
          {member.avatarUrl ? (
            <img src={member.avatarUrl} alt={member.displayName} className="w-full h-full object-cover" />
          ) : (
            <span className="text-base font-bold text-accent">{(member.displayName || '?').charAt(0)}</span>
          )}
        </div>
        <span className="absolute bottom-0 end-0 w-3 h-3 rounded-full bg-success border-2 border-page" />
      </div>

      <div className="flex-1 min-w-0 flex flex-col items-start">
        <span className="text-sm font-bold text-white truncate">{member.displayName}</span>
        <span className="text-xs font-semibold text-secondary">
          {t.levelLabel} {member.level}
        </span>
      </div>

      {!isCurrentUser && (
        <MemberFollowButton isFollowing={isFollowing} pending={followPending} onToggle={onToggleFollow} />
      )}
    </button>
  );
};

export const OnlineMembersPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, dir } = useLocale();
  const goBack = useSafeGoBack(id ? ROUTES.COMMUNITY(id) : ROUTES.DISCOVER);

  const {
    onlineMembers,
    onlineCount,
    loading,
    error,
    refetch,
    currentUserId,
    followingIds,
    followPendingIds,
    toggleFollow,
  } = useCommunityPresence(id, { heartbeat: true });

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
          {t.onlineMembersTitle} ({onlineCount})
        </h1>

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
      ) : onlineMembers.length === 0 ? (
        <div className="flex-1 flex items-center justify-center p-4">
          <EmptyState title={t.noOnlineMembersYet} description={t.noOnlineMembersYetDesc} />
        </div>
      ) : (
        <main className="flex-1 flex flex-col pb-8">
          {onlineMembers.map((member) => (
            <OnlineMemberRow
              key={member.uid}
              member={member}
              communityId={id || ''}
              isCurrentUser={member.uid === currentUserId}
              isFollowing={followingIds.has(member.uid)}
              followPending={followPendingIds.has(member.uid)}
              onToggleFollow={() => toggleFollow(member.uid)}
            />
          ))}
        </main>
      )}
    </div>
  );
};
