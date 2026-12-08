import React, { useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { EmptyState } from '../../../core/components/EmptyState.tsx';
import { ROUTES } from '../../../core/routes/routes.ts';
import { getLevelProgress } from '../../../core/services/xpService.ts';
import { useCommunityMember } from '../hooks/useCommunityMember.ts';
import { useStartPrivateChat, PrivateChatInviteModal } from '../../chat/index.ts';
import { ShareProfileSheet } from '../../profile/index.ts';

type MemberTabType = 'posts' | 'wall' | 'saved';

export const CommunityMemberProfilePage: React.FC = () => {
  const { communityId, userId } = useParams<{
    communityId: string;
    userId: string;
  }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthContext();
  const { t, dir, locale } = useLocale();

  const {
    membership,
    publicUser,
    loading,
    error,
    refetch,
    isFollowing,
    followLoading,
    toggleFollow,
  } = useCommunityMember(communityId, userId);
  const [activeTab, setActiveTab] = useState<MemberTabType>('posts');
  const [isMemberMenuOpen, setIsMemberMenuOpen] = useState(false);
  const [isShareSheetOpen, setIsShareSheetOpen] = useState(false);

  const isCurrentUser = user?.uid === userId;

  const invite = useStartPrivateChat(communityId, userId, (chat) => {
    if (communityId) navigate(ROUTES.COMMUNITY_CHAT_ROOM(communityId, chat.id));
  });

  // Safe back navigation logic
  const handleBack = () => {
    if (location.key !== 'default') {
      navigate(-1);
    } else if (communityId) {
      navigate(ROUTES.COMMUNITY(communityId), { replace: true });
    } else {
      navigate(ROUTES.DISCOVER, { replace: true });
    }
  };

  // Format "Member since Month Year"
  const formattedMemberSince = (() => {
    if (!membership?.joinedAt) return '';
    const date = new Date(membership.joinedAt);
    try {
      const monthName = date.toLocaleDateString(
        locale === 'ar' ? 'ar-SA' : locale === 'ru' ? 'ru-RU' : 'en-US',
        { month: 'long' }
      );
      const year = date.getFullYear();
      return `${t.memberSince} ${monthName} ${year}`;
    } catch {
      return `${t.memberSince} ${date.getFullYear()}`;
    }
  })();

  // Resolved display name, avatar, and bio
  const displayName =
    membership?.nickname ||
    publicUser?.displayName ||
    publicUser?.username ||
    'Member';

  const avatarUrl = membership?.avatarUrl || publicUser?.avatarUrl || '';
  const bio = membership?.bio || '';
  // Cover art drives a page-wide fixed backdrop; informational cards turn translucent over it.
  const hasBanner = Boolean(membership?.bannerUrl);
  const currentLevel = membership?.level ?? 1;
  // Same pure helper ProfileHeader uses for its level bar — no extra read, no fabricated value.
  const levelProgress = getLevelProgress(membership?.xp ?? 0);

  // Tabs configuration
  const tabs: { key: MemberTabType; label: string }[] = [
    { key: 'posts', label: t.tabPosts },
    { key: 'wall', label: t.tabWall },
    { key: 'saved', label: t.tabSavedPosts },
  ];

  // 1. Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  // 2. Error state
  if (error) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <ErrorState message={error} onRetry={refetch} />
        </div>
      </div>
    );
  }

  // 3. Not a member / Membership not found
  if (!membership) {
    return (
      <div className="min-h-screen bg-page flex flex-col items-center justify-center p-4">
        <EmptyState
          title={t.noDataYet}
          description={t.noSearchResultsDesc}
          action={{
            label: t.backToDiscover,
            onClick: handleBack,
          }}
        />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-page text-white flex flex-col select-none relative z-0 pb-16"
      dir={dir}
    >
      {/* Full-page cover backdrop — stays pinned to the viewport while the page scrolls over it. */}
      {membership.bannerUrl && (
        <div className="fixed inset-0 -z-10 pointer-events-none">
          <img
            src={membership.bannerUrl}
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-page/50" />
        </div>
      )}

      {/* Top Header Navigation (Safe Back + Three Dots Placeholder) */}
      <header
        className={`px-4 py-3.5 flex items-center justify-between z-10 sticky top-0 backdrop-blur-md ${
          hasBanner ? 'bg-page/30' : 'bg-page/90'
        }`}
      >
        {/* Back Button */}
        <button
          type="button"
          onClick={handleBack}
          aria-label={t.goBack}
          className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/10 active:bg-white/20 transition-colors cursor-pointer"
        >
          {dir === 'rtl' ? (
            <svg
              className="w-6 h-6 stroke-[2.5]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          ) : (
            <svg
              className="w-6 h-6 stroke-[2.5]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          )}
        </button>

        {/* Three dots menu — "Share" for own profile, "Start Chat" when viewing another member */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsMemberMenuOpen((v) => !v)}
            aria-label={t.openMemberOptionsMenu}
            className="w-10 h-10 flex items-center justify-center text-secondary hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
          >
            <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
              <circle cx="5" cy="12" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="19" cy="12" r="2" />
            </svg>
          </button>

          {isMemberMenuOpen && (
            <div className="absolute top-11 end-0 z-20 min-w-[160px] bg-surface border border-subtle rounded-xl overflow-hidden shadow-xl">
              {isCurrentUser ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsMemberMenuOpen(false);
                    setIsShareSheetOpen(true);
                  }}
                  className="w-full px-4 py-3 text-sm font-semibold text-white text-start hover:bg-white/5 transition cursor-pointer"
                >
                  {t.shareMemberProfileMenuLabel}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIsMemberMenuOpen(false);
                    invite.open();
                  }}
                  className="w-full px-4 py-3 text-sm font-semibold text-white text-start hover:bg-white/5 transition cursor-pointer"
                >
                  {t.startChatMenuLabel}
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Profile Info Section — sits directly over the page-wide cover backdrop, no banner box */}
      <div className="relative flex flex-col items-center w-full px-4 pt-6 pb-4">
        {/* Avatar with Turquoise Ring & Plus Button (visual only) */}
        <div className="relative w-28 h-28 mb-3">
          <div className="w-28 h-28 rounded-full border-2 border-accent p-0.5 shadow-[0_0_20px_rgba(0,240,212,0.25)] flex items-center justify-center overflow-hidden bg-surface">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-surface flex items-center justify-center text-3xl font-extrabold text-accent">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          {/* Plus icon on top of avatar (visual only) */}
          <div className="absolute -top-1 right-0 w-7 h-7 rounded-full bg-accent text-page flex items-center justify-center font-extrabold text-base shadow-md border-2 border-page">
            +
          </div>
        </div>

        {/* Member Name + Verification Badge Placeholder (visual only) */}
        <div className="flex items-center gap-2 mb-2">
          <h1 className="text-xl font-extrabold text-white tracking-wide">
            {displayName}
          </h1>
          {/* Verification Badge (visual only) */}
          <div className="w-5 h-5 rounded-md bg-elevated border border-subtle flex items-center justify-center">
            <svg
              className="w-3 h-3 text-secondary fill-current"
              viewBox="0 0 24 24"
            >
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
            </svg>
          </div>
        </div>

        {/* Level Badge as a horizontal progress bar — fill reflects real XP progress within the level */}
        <div
          className={`relative w-44 h-6 rounded-full border overflow-hidden mb-3 shadow-inner ${
            hasBanner
              ? 'bg-elevated/40 border-subtle/40 backdrop-blur-sm'
              : 'bg-elevated border-subtle'
          }`}
        >
          <div
            className="absolute inset-y-0 start-0 bg-accent transition-all duration-500 ease-out"
            style={{ width: `${levelProgress.progressPercent}%` }}
          />
          <div className="relative z-10 h-full flex items-center justify-center gap-1.5 text-[11px] font-extrabold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
            <span>LV{currentLevel}</span>
            <span>
              {t.levelLabel} {currentLevel}
            </span>
          </div>
        </div>

        {/* Edit Button (Visible only if current user) */}
        {isCurrentUser ? (
          <div className="mb-4">
            <button
              type="button"
              onClick={() => {
                if (communityId && userId) navigate(ROUTES.COMMUNITY_MEMBER_EDIT(communityId, userId));
              }}
              className="flex items-center gap-1.5 px-6 py-1.5 rounded-xl border border-subtle bg-surface text-xs font-semibold text-white shadow-sm hover:border-accent transition cursor-pointer"
            >
              <span>{t.editProfileBtn}</span>
              <svg
                className="w-3.5 h-3.5 text-accent"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </button>
          </div>
        ) : (
          <div className="mb-4 flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleFollow}
              disabled={followLoading}
              className={`px-6 py-1.5 rounded-xl font-semibold text-xs shadow-sm transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 ${
                isFollowing
                  ? 'bg-elevated border border-subtle text-accent hover:bg-subtle'
                  : 'bg-gradient-to-r from-accent to-badge-blue text-page hover:opacity-90'
              }`}
            >
              {followLoading ? (
                <Spinner size="sm" className="border-current" />
              ) : isFollowing ? (
                <>
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>{t.followingUserBtn}</span>
                </>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  <span>{t.followUserBtn}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={invite.open}
              disabled={invite.isOpening}
              className="flex items-center gap-1.5 px-6 py-1.5 rounded-xl border border-subtle bg-surface text-xs font-semibold text-white shadow-sm hover:border-accent transition cursor-pointer disabled:opacity-60"
            >
              <span>{t.startChatBtn}</span>
              {invite.isOpening ? (
                <Spinner size="sm" className="border-accent" />
              ) : (
                <svg
                  className="w-3.5 h-3.5 text-accent"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Achievements & Currency Row — sides swapped to match the reference layout */}
      <div className="px-4 mb-4 flex items-center justify-between gap-3">
        {/* Achievements Button: "🏆 إنجازات" (visual only) */}
        <div className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-warning to-gold text-page font-extrabold text-xs shadow-md cursor-default">
          <span>🏆</span>
          <span>{t.achievementsLabel}</span>
        </div>

        {/* Currency Pill: "A 0 +" (visual only) */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-accent text-page font-extrabold text-xs shadow-md">
          <span className="w-4 h-4 rounded-full bg-page text-accent text-[10px] flex items-center justify-center font-extrabold">
            A
          </span>
          <span>0</span>
          <span className="text-sm font-extrabold mr-0.5">+</span>
        </div>
      </div>

      {/* Real Statistics 3-Column Row — standalone columns, no shared container/borders (Real values from membership doc) */}
      <div className="mx-4 grid grid-cols-3 py-3.5 mb-5">
        {/* Followers Count */}
        <div
          onClick={() => communityId && userId && navigate(ROUTES.COMMUNITY_MEMBER_FOLLOWERS(communityId, userId))}
          className="flex flex-col items-center justify-center cursor-pointer hover:bg-white/[0.02] transition"
        >
          <span className="text-base font-extrabold text-white">
            {membership.followersCount}
          </span>
          <span className="text-[11px] font-semibold text-secondary mt-0.5">
            {t.communityMemberStatsFollowers}
          </span>
        </div>

        {/* Following Count */}
        <div
          onClick={() => communityId && userId && navigate(ROUTES.COMMUNITY_MEMBER_FOLLOWING(communityId, userId))}
          className="flex flex-col items-center justify-center cursor-pointer hover:bg-white/[0.02] transition"
        >
          <span className="text-base font-extrabold text-white">
            {membership.followingCount}
          </span>
          <span className="text-[11px] font-semibold text-secondary mt-0.5">
            {t.communityMemberStatsFollowing}
          </span>
        </div>

        {/* Popularity / Reputation */}
        <div className="flex flex-col items-center justify-center">
          <span className="text-base font-extrabold text-white">
            {membership.popularity}
          </span>
          <span className="text-[11px] font-semibold text-secondary mt-0.5">
            {t.communityMemberStatsPopularity}
          </span>
        </div>
      </div>

      {/* Member Bio & "Member Since" Header */}
      <div className="px-4 mb-5">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-extrabold text-white">
            {t.memberBioLabel || 'سيرة ذاتية'}
          </h2>
          <span className="text-xs font-semibold text-secondary">
            {formattedMemberSince}
          </span>
        </div>

        {bio ? (
          <p
            className={`text-sm text-secondary border rounded-xl p-3 leading-relaxed whitespace-pre-line ${
              hasBanner
                ? 'bg-surface/40 border-subtle/40 backdrop-blur-sm'
                : 'bg-surface border-subtle'
            }`}
          >
            {bio}
          </p>
        ) : (
          <p className="text-xs font-semibold text-accent mt-1 cursor-default">
            {t.addBioPrompt}
          </p>
        )}
      </div>

      {/* Tabs Row: منشورات / حائط / منشورات محفوظة */}
      <div
        className={`w-full border-b border-subtle px-4 sticky top-14 z-10 mb-4 ${
          hasBanner ? 'bg-page/30 backdrop-blur-md' : 'bg-page backdrop-blur-md'
        }`}
      >
        <div className="flex items-center justify-around">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`py-3 text-sm font-semibold transition-all relative whitespace-nowrap cursor-pointer ${
                  isActive ? 'text-accent' : 'text-secondary hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 inset-x-0 h-[2.5px] bg-accent rounded-t-full shadow-[0_-1px_6px_rgba(0,240,212,0.6)]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Create New Post Bar Placeholder (visual only) */}
      <div className="mx-4 mb-6">
        <div
          className={`w-full h-12 rounded-xl border px-4 flex items-center gap-3 text-sm text-secondary font-normal shadow-inner cursor-default ${
            hasBanner
              ? 'bg-surface/40 border-subtle/40 backdrop-blur-sm'
              : 'bg-surface border-subtle'
          }`}
        >
          <div className="w-7 h-7 rounded-full bg-accent text-page flex items-center justify-center font-extrabold text-base">
            +
          </div>
          <span>{t.createPostPlaceholder}</span>
        </div>
      </div>

      {/* My Wiki Articles Section Placeholder (visual only) */}
      <div className="mx-4 mb-6">
        <h3 className="text-xs font-extrabold text-white mb-2.5">
          {t.myWikiArticles}
        </h3>
        <div
          className={`w-20 h-28 rounded-xl border border-dashed border-subtle flex items-center justify-center text-secondary text-xl font-semibold cursor-default ${
            hasBanner ? 'bg-surface/25 backdrop-blur-sm' : 'bg-surface/50'
          }`}
        >
          +
        </div>
      </div>

      {/* Tab Empty Content Body */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <EmptyState
          title={t.noContentYet}
          description={t.noSearchResultsDesc}
        />
      </main>

      <PrivateChatInviteModal
        isOpen={invite.isOpen}
        message={invite.message}
        onMessageChange={invite.setMessage}
        isSubmitting={invite.isSubmitting}
        errorMsg={invite.errorMsg}
        onSend={invite.send}
        onClose={invite.close}
      />

      {communityId && userId && (
        <ShareProfileSheet
          shareUrl={`${window.location.origin}${ROUTES.COMMUNITY_MEMBER(communityId, userId)}`}
          username={displayName}
          isOpen={isShareSheetOpen}
          onClose={() => setIsShareSheetOpen(false)}
        />
      )}
    </div>
  );
};
