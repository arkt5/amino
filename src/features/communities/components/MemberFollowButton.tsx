import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';

interface MemberFollowButtonProps {
  isFollowing: boolean;
  pending: boolean;
  onToggle: () => void;
}

/** Shared by CommunityMembersPage and OnlineMembersPage's member rows. */
export const MemberFollowButton: React.FC<MemberFollowButtonProps> = ({ isFollowing, pending, onToggle }) => {
  const { t } = useLocale();

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      disabled={pending}
      className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
        isFollowing
          ? 'bg-accent text-page'
          : 'bg-transparent border border-accent text-accent hover:bg-accent/10'
      }`}
    >
      {pending ? (
        <Spinner size="2xs" className="border-current" />
      ) : (
        <span>{isFollowing ? t.followingUserBtn : t.followUserBtn}</span>
      )}
    </button>
  );
};
