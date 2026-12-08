import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { ConfirmModal } from '../../../core/components/ConfirmModal.tsx';
import { useSafeGoBack } from '../../../core/hooks/useSafeGoBack.ts';
import { ROUTES } from '../../../core/routes/routes.ts';
import { useChatInfo } from '../hooks/useChatInfo.ts';
import { PublicUserProfile } from '../../../core/services/userProfileService.ts';
import { ShareProfileSheet } from '../../profile/index.ts';

const MemberAvatar: React.FC<{
  profile: PublicUserProfile;
  onClick?: () => void;
  className?: string;
  isCoHost?: boolean;
  coHostBadgeLabel?: string;
}> = ({ profile, onClick, className = 'w-14 shrink-0', isCoHost, coHostBadgeLabel }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={!onClick}
    className={`flex flex-col items-center gap-1.5 disabled:cursor-default cursor-pointer ${className}`}
  >
    <div className="w-12 h-12 rounded-full bg-elevated border border-subtle overflow-hidden flex items-center justify-center text-sm font-bold text-secondary">
      {profile.avatarUrl ? (
        <img src={profile.avatarUrl} alt="" className="w-full h-full object-cover" />
      ) : (
        (profile.displayName || profile.username || '').charAt(0)
      )}
    </div>
    <span className="text-[10px] text-secondary truncate w-full text-center">
      {profile.displayName || profile.username}
    </span>
    {isCoHost && (
      <span className="px-1.5 py-0.5 rounded-full bg-badge-blue text-white text-[8.5px] font-extrabold leading-none">
        {coHostBadgeLabel}
      </span>
    )}
  </button>
);

export const ChatInfoPage: React.FC = () => {
  const { communityId, chatId } = useParams<{ communityId: string; chatId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const { t, dir } = useLocale();

  const goToMember = (memberUid: string) => {
    if (!communityId || memberUid === user?.uid) return undefined;
    return () => navigate(ROUTES.COMMUNITY_MEMBER(communityId, memberUid));
  };
  const goBack = useSafeGoBack(
    communityId && chatId ? ROUTES.COMMUNITY_CHAT_ROOM(communityId, chatId) : ROUTES.DISCOVER
  );
  const [shareSheetOpen, setShareSheetOpen] = useState(false);

  const {
    chat,
    loading,
    error,
    refetch,
    isMember,
    pinned,
    togglingPinned,
    togglePinned,
    isHost,
    canTransferOwnership,
    canClaimOwnership,
    claiming,
    claimConfirmOpen,
    openClaimConfirm,
    closeClaimConfirm,
    confirmClaim,
    hostProfile,
    memberProfiles,
    coHostIds,
    joining,
    handleJoin,
    leaving,
    leaveConfirmOpen,
    openLeaveConfirm,
    closeLeaveConfirm,
    confirmLeave,
    deleting,
    deleteConfirmOpen,
    openDeleteConfirm,
    closeDeleteConfirm,
    confirmDelete,
  } = useChatInfo(communityId, chatId);

  const handleConfirmDelete = async () => {
    const ok = await confirmDelete();
    if (ok && communityId) {
      navigate(ROUTES.COMMUNITY_MY_CHATS(communityId), { replace: true });
    }
  };

  const goToMemberHandler = hostProfile ? goToMember(hostProfile.uid) : undefined;

  return (
    <div className="min-h-screen bg-page text-white flex flex-col select-none" dir={dir}>
      <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md px-4 py-3.5 border-b border-subtle flex items-center justify-between">
        <button
          type="button"
          onClick={goBack}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 text-white/90 hover:text-white transition-colors cursor-pointer"
          aria-label={t.goBack}
        >
          <svg className="w-5 h-5 stroke-[2.2]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <h1 className="text-base font-semibold text-white tracking-wide">{t.chatInfoTitle}</h1>

        <button
          type="button"
          onClick={() => setShareSheetOpen(true)}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 text-white/90 hover:text-white transition-colors cursor-pointer"
          aria-label={t.shareChatAria}
        >
          <svg className="w-4.5 h-4.5 stroke-[2.2]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
            <polyline points="16 6 12 2 8 6" />
            <line x1="12" y1="2" x2="12" y2="15" />
          </svg>
        </button>
      </header>

      {loading ? (
        <div className="flex-1 flex items-center justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : error || !chat || chat.type === 'private' ? (
        // Private chats were never designed for this screen (see CLAUDE.md's
        // "قرارات معمارية مقصودة" #9 — no info-screen link is shown for them
        // in ChatRoomPage, but the route itself has no type guard, so a
        // direct/bookmarked/shared URL could still reach it without this).
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-sm">
            <ErrorState
              message={chat?.type === 'private' ? t.chatRoomLoadError : error || t.chatRoomLoadError}
              onRetry={chat?.type === 'private' ? goBack : refetch}
            />
          </div>
        </div>
      ) : (
        <main className="flex-1 flex flex-col pb-8">
          <div className="h-44 relative overflow-hidden shrink-0 bg-gradient-to-br from-elevated to-surface">
            {chat.iconUrl && (
              <>
                <img src={chat.iconUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-page/15 to-page/90" />
              </>
            )}
          </div>

          <div className="flex justify-center -mt-10 shrink-0">
            <div className="w-16 h-16 rounded-2xl bg-surface border-2 border-accent overflow-hidden flex items-center justify-center text-lg font-bold text-accent shadow-lg">
              {chat.iconUrl ? (
                <img src={chat.iconUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                chat.name.charAt(0)
              )}
            </div>
          </div>

          <h2 className="text-center text-white text-base font-extrabold mt-2 px-6">{chat.name}</h2>
          {chat.bio && (
            <p className="text-center text-secondary text-xs leading-relaxed mt-1.5 px-6">{chat.bio}</p>
          )}

          {hostProfile && (
            <>
              <h3 className="text-secondary text-xs font-bold mt-5 mb-2.5 px-4 text-center">
                {t.chatInfoHostSectionLabel}
              </h3>
              <div className="flex flex-col items-center px-4">
                <button
                  type="button"
                  onClick={goToMemberHandler}
                  disabled={!goToMemberHandler}
                  className="flex flex-col items-center disabled:cursor-default cursor-pointer"
                >
                  <div className="w-16 h-16 rounded-full bg-elevated border-2 border-gold overflow-hidden flex items-center justify-center text-lg font-bold text-secondary">
                    {hostProfile.avatarUrl ? (
                      <img src={hostProfile.avatarUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      (hostProfile.displayName || hostProfile.username || '').charAt(0)
                    )}
                  </div>
                  <span className="text-white text-sm font-extrabold mt-2">
                    {hostProfile.displayName || hostProfile.username}
                  </span>
                  <span className="mt-1.5 px-2.5 py-1 rounded-full bg-gold text-gold-contrast text-[10px] font-extrabold">
                    {t.chatHostLabel}
                  </span>
                </button>
                <p className="text-center text-secondary text-xs leading-relaxed mt-3 px-6">
                  {t.chatInfoHostDescription}
                </p>
              </div>
            </>
          )}

          <h3 className="text-secondary text-xs font-bold mt-5 mb-2.5 px-4">
            {t.chatInfoMembersSectionLabel} ({chat.membersCount})
          </h3>
          <div className="grid grid-cols-4 gap-3 px-4">
            {memberProfiles.map((profile) => (
              <MemberAvatar
                key={profile.uid}
                profile={profile}
                onClick={goToMember(profile.uid)}
                className="w-full"
                isCoHost={coHostIds.has(profile.uid)}
                coHostBadgeLabel={t.chatCoHostBadgeLabel}
              />
            ))}
          </div>

          {isMember && (
            <div className="mt-6 border-t border-subtle">
              {/* Do Not Disturb — not built yet, see CLAUDE.md "متبقٍ مؤجل". No onClick, no invented behavior. */}
              <div className="flex items-center justify-between px-4 py-3.5 border-b border-subtle">
                <span className="text-sm text-muted">{t.chatDoNotDisturbLabel}</span>
                <div className="w-9.5 h-5.5 rounded-full bg-elevated shrink-0" />
              </div>

              <button
                type="button"
                onClick={togglePinned}
                disabled={togglingPinned}
                aria-label={t.chatPinToMyChatsLabel}
                className="w-full flex items-center justify-between px-4 py-3.5 border-b border-subtle cursor-pointer hover:bg-white/5 transition-colors disabled:opacity-60"
              >
                <span className="text-sm text-white font-semibold">{t.chatPinToMyChatsLabel}</span>
                {togglingPinned ? (
                  <Spinner size="sm" />
                ) : (
                  <div
                    className={`w-9.5 h-5.5 rounded-full p-0.5 transition-colors duration-300 ease-in-out flex items-center shrink-0 ${
                      pinned ? 'bg-accent' : 'bg-subtle'
                    }`}
                  >
                    <div
                      className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transform transition-transform duration-300 ease-in-out ${
                        pinned ? (dir === 'rtl' ? '-translate-x-4' : 'translate-x-4') : 'translate-x-0'
                      }`}
                    />
                  </div>
                )}
              </button>

              {/* Chat bubble shape — not built yet, see CLAUDE.md "متبقٍ مؤجل". No onClick, no invented behavior. */}
              <div className="flex items-center justify-between px-4 py-3.5">
                <span className="text-sm text-muted">{t.chatBubbleShapeLabel}</span>
                <svg className="w-3.5 h-3.5 text-secondary rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </div>
            </div>
          )}

          {/* Announcement — not built yet (no destination screen exists). No onClick, no invented behavior. */}
          <div className="mt-6 border-t border-subtle">
            <div className="flex items-center justify-between px-4 py-3.5">
              <span className="text-sm text-white font-semibold">{t.chatAnnouncementBtn}</span>
              <svg className="w-3.5 h-3.5 text-secondary rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </div>
          </div>

          {canClaimOwnership && (
            <div className="mt-6 border-t border-subtle">
              <button
                type="button"
                onClick={openClaimConfirm}
                className="w-full flex flex-col items-start gap-0.5 px-4 py-3.5 hover:bg-white/5 transition cursor-pointer"
              >
                <span className="text-accent text-sm font-semibold">{t.chatClaimOwnershipLabel}</span>
                <span className="text-secondary text-xs">{t.chatClaimOwnershipRowDesc}</span>
              </button>
            </div>
          )}

          {isHost ? (
            <div className="mt-6 border-t border-subtle">
              <button
                type="button"
                onClick={() => navigate(ROUTES.COMMUNITY_CHAT_EDIT(communityId!, chatId!))}
                className="w-full flex items-center justify-between px-4 py-3.5 border-b border-subtle hover:bg-white/5 transition cursor-pointer"
              >
                <span className="text-white text-sm font-semibold">{t.chatEditBtn}</span>
                <svg className="w-3.5 h-3.5 text-secondary rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => navigate(ROUTES.COMMUNITY_CHAT_COHOSTS(communityId!, chatId!))}
                className="w-full flex items-center justify-between px-4 py-3.5 border-b border-subtle hover:bg-white/5 transition cursor-pointer"
              >
                <div className="flex flex-col items-start gap-0.5">
                  <span className="text-white text-sm font-semibold">{t.chatCoHostsLabel}</span>
                  <span className="text-secondary text-xs">{t.chatCoHostsRowDesc}</span>
                </div>
                <svg className="w-3.5 h-3.5 text-secondary rotate-180 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
              {canTransferOwnership && (
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.COMMUNITY_CHAT_TRANSFER_OWNERSHIP(communityId!, chatId!))}
                  className="w-full flex items-center justify-between px-4 py-3.5 border-b border-subtle hover:bg-white/5 transition cursor-pointer"
                >
                  <div className="flex flex-col items-start gap-0.5">
                    <span className="text-white text-sm font-semibold">{t.chatTransferOwnershipLabel}</span>
                    <span className="text-secondary text-xs">{t.chatTransferOwnershipRowDesc}</span>
                  </div>
                  <svg className="w-3.5 h-3.5 text-secondary rotate-180 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              )}
              <button
                type="button"
                onClick={openDeleteConfirm}
                className="w-full px-4 py-3.5 text-center hover:bg-white/5 transition cursor-pointer"
              >
                <span className="text-danger text-sm font-bold">{t.chatDeleteBtn}</span>
              </button>
            </div>
          ) : isMember ? (
            <div className="mt-6 border-t border-subtle">
              <button
                type="button"
                onClick={openLeaveConfirm}
                className="w-full px-4 py-3.5 text-center hover:bg-white/5 transition cursor-pointer"
              >
                <span className="text-danger text-sm font-bold">{t.chatLeaveBtn}</span>
              </button>
            </div>
          ) : (
            <div className="px-4 mt-6">
              <button
                type="button"
                onClick={handleJoin}
                disabled={joining}
                className="w-full h-12 rounded-xl bg-accent hover:bg-accent-hover active:bg-accent-active text-page font-extrabold text-sm flex items-center justify-center transition cursor-pointer disabled:opacity-50"
              >
                {joining ? <Spinner size="base" className="border-page" /> : t.chatJoinBtn}
              </button>
            </div>
          )}
        </main>
      )}

      <ConfirmModal
        isOpen={leaveConfirmOpen}
        title={t.chatLeaveConfirmTitle}
        description={t.chatLeaveConfirmDesc}
        confirmLabel={t.chatLeaveBtn}
        isDestructive
        isLoading={leaving}
        onConfirm={confirmLeave}
        onClose={closeLeaveConfirm}
      />

      <ConfirmModal
        isOpen={deleteConfirmOpen}
        title={t.chatDeleteConfirmTitle}
        description={t.chatDeleteConfirmDesc}
        confirmLabel={t.chatDeletePermanentBtn}
        isDestructive
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onClose={closeDeleteConfirm}
      />

      <ConfirmModal
        isOpen={claimConfirmOpen}
        title={t.chatClaimOwnershipConfirmTitle}
        description={t.chatClaimOwnershipConfirmDesc}
        confirmLabel={t.chatClaimOwnershipLabel}
        isDestructive
        isLoading={claiming}
        onConfirm={confirmClaim}
        onClose={closeClaimConfirm}
      />

      {communityId && chatId && (
        <ShareProfileSheet
          shareUrl={`${window.location.origin}${ROUTES.COMMUNITY_CHAT_ROOM(communityId, chatId)}`}
          username={chat?.name}
          isOpen={shareSheetOpen}
          onClose={() => setShareSheetOpen(false)}
        />
      )}
    </div>
  );
};
