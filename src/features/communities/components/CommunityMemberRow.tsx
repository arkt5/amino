import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { ROUTES } from '../../../core/routes/routes.ts';
import { CommunityMemberCard } from '../hooks/useCommunityMembers.ts';
import { MemberFollowButton } from './MemberFollowButton.tsx';

/** Shared by CommunityMembersPage and OnlineActivitySheet's member rows. */
export const CommunityMemberRow: React.FC<{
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
    <div className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/[0.03] transition-colors">
      <button
        type="button"
        onClick={() => navigate(ROUTES.COMMUNITY_MEMBER(communityId, member.uid))}
        className="flex flex-1 min-w-0 items-center gap-3 cursor-pointer text-start"
      >
        <div
          className={`w-12 h-12 rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-elevated ${
            member.leaderRole ? 'border-2 border-gold' : 'border border-subtle'
          }`}
        >
          {member.avatarUrl ? (
            <img src={member.avatarUrl} alt={member.displayName} className="w-full h-full object-cover" />
          ) : (
            <span className="text-base font-bold text-accent">{(member.displayName || '?').charAt(0)}</span>
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col items-start">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-sm font-bold text-white truncate">{member.displayName}</span>
            {member.leaderRole && <span className="shrink-0">👑</span>}
          </div>
          <span className="text-xs font-semibold text-secondary">
            {t.levelLabel} {member.level}
          </span>
        </div>
      </button>
      {!isCurrentUser && (
        <MemberFollowButton isFollowing={isFollowing} pending={followPending} onToggle={onToggleFollow} />
      )}
    </div>
  );
};
