import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { ROUTES } from '../../../core/routes/routes.ts';
import { CommunityMemberCard } from '../hooks/useCommunityMembers.ts';
import { useOnlineActivitySheet } from '../hooks/useOnlineActivitySheet.ts';
import { CommunityMemberRow } from './CommunityMemberRow.tsx';

interface OnlineActivitySheetProps {
  isOpen: boolean;
  onClose: () => void;
  communityId: string;
  membersCount: number;
  onlineMembers: CommunityMemberCard[];
  onlineLoading: boolean;
  onlineError: string | null;
  onRetryOnline: () => void;
  currentUserId?: string;
  followingIds: Set<string>;
  followPendingIds: Set<string>;
  onToggleFollow: (uid: string) => void;
}

/**
 * "What's happening now" quick-look sheet (design photo_7/photo_8). A bottom
 * sheet rather than a full screen by explicit design precedence (CLAUDE.md
 * section 5, same reasoning as MessageActionsSheet): it only previews —
 * "see all members" hands off to the real full screen (CommunityMembersPage).
 */
export const OnlineActivitySheet: React.FC<OnlineActivitySheetProps> = ({
  isOpen,
  onClose,
  communityId,
  membersCount,
  onlineMembers,
  onlineLoading,
  onlineError,
  onRetryOnline,
  currentUserId,
  followingIds,
  followPendingIds,
  onToggleFollow,
}) => {
  const { t, dir } = useLocale();
  const navigate = useNavigate();
  const { leaders, newMembers, loading, error, refetch } = useOnlineActivitySheet(communityId, isOpen);

  if (!isOpen) return null;

  const renderRow = (member: CommunityMemberCard) => (
    <CommunityMemberRow
      key={member.uid}
      member={member}
      communityId={communityId}
      isCurrentUser={member.uid === currentUserId}
      isFollowing={followingIds.has(member.uid)}
      followPending={followPendingIds.has(member.uid)}
      onToggleFollow={() => onToggleFollow(member.uid)}
    />
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" dir={dir}>
      <button
        type="button"
        aria-label={t.cancel}
        className="fixed inset-0 bg-black/70 cursor-default w-full h-full border-0 p-0"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md max-h-[88dvh] bg-surface border-t border-subtle rounded-t-3xl flex flex-col overflow-hidden animate-fadeIn">
        <div className="shrink-0 px-4 py-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="w-9 h-9 rounded-full bg-elevated flex items-center justify-center text-white cursor-pointer hover:bg-subtle transition-colors"
          >
            <svg className="w-5 h-5 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
          <h2 className="flex-1 text-base font-extrabold text-white text-end truncate">{t.onlineSheetTitle}</h2>
        </div>

        <div className="flex-1 overflow-y-auto pb-4">
          {/* Online now */}
          <div className="px-4 py-3 border-t border-subtle">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2.5 h-2.5 rounded-full bg-success shrink-0" />
              <span className="text-sm font-bold text-white">
                {t.onlineMembersTitle} ({onlineMembers.length})
              </span>
            </div>
            {onlineLoading ? (
              <div className="py-4 flex justify-center">
                <Spinner size="md" />
              </div>
            ) : onlineError ? (
              <ErrorState message={onlineError} onRetry={onRetryOnline} />
            ) : (
              <div className="flex items-start gap-3 overflow-x-auto no-scrollbar">
                {onlineMembers.map((m) => (
                  <button
                    key={m.uid}
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate(ROUTES.COMMUNITY_MEMBER(communityId, m.uid));
                    }}
                    className="flex flex-col items-center gap-1 w-16 shrink-0 cursor-pointer"
                  >
                    <div className="relative">
                      <div className="w-14 h-14 rounded-full overflow-hidden bg-elevated border border-subtle flex items-center justify-center">
                        {m.avatarUrl ? (
                          <img src={m.avatarUrl} alt={m.displayName} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-base font-bold text-accent">{(m.displayName || '?').charAt(0)}</span>
                        )}
                      </div>
                      <span className="absolute top-0 start-0 w-3 h-3 rounded-full bg-success border-2 border-surface" />
                    </div>
                    <span className="text-[11px] font-semibold text-secondary truncate w-full text-center">
                      {m.displayName}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* All members preview: leaders + newest */}
          <div className="border-t border-subtle">
            <div className="px-4 py-3 flex items-center gap-2">
              <span className="text-sm font-bold text-white">
                {t.drawerAllMembersLabel} ({membersCount})
              </span>
            </div>

            {loading ? (
              <div className="py-6 flex justify-center">
                <Spinner size="md" />
              </div>
            ) : error ? (
              <div className="px-4 pb-4">
                <ErrorState message={error} onRetry={refetch} />
              </div>
            ) : (
              <>
                {leaders.length > 0 && (
                  <>
                    <p className="px-4 py-1.5 text-xs font-semibold text-muted bg-page/40">{t.membersSectionLeaders}</p>
                    {leaders.map(renderRow)}
                  </>
                )}
                {newMembers.length > 0 && (
                  <>
                    <p className="px-4 py-1.5 text-xs font-semibold text-muted bg-page/40">{t.membersSectionNew}</p>
                    {newMembers.map(renderRow)}
                  </>
                )}
              </>
            )}
          </div>

          <div className="px-4 pt-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate(ROUTES.COMMUNITY_MEMBERS(communityId));
              }}
              className="w-full py-3 rounded-full border border-accent text-accent text-sm font-extrabold cursor-pointer hover:bg-accent/10 transition-colors"
            >
              {t.onlineSheetSeeAll} ({membersCount})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
