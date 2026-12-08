import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { EmptyState } from '../../../core/components/EmptyState.tsx';
import { useCommunity } from '../hooks/useCommunity.ts';
import { useCommunityPresence } from '../hooks/useCommunityPresence.ts';
import { useSafeGoBack } from '../../../core/hooks/useSafeGoBack.ts';
import { ROUTES } from '../../../core/routes/routes.ts';
import { CommunityDrawer } from './CommunityDrawer.tsx';
import { CommunityBottomBar } from './CommunityBottomBar.tsx';
import { CommunityCreateMenuSheet } from './CommunityCreateMenuSheet.tsx';
import { OnlineActivitySheet } from './OnlineActivitySheet.tsx';
import { CommunityPageTab } from '../types/communities.types.ts';
import { PostFeed } from '../../posts/index.ts';

// Visual activity bar indicator (Visual placeholder only - to be linked to real activity logic later)
const TOTAL_ACTIVITY_BARS = 10;
const DEFAULT_FILLED_ACTIVITY_BARS = 3;
const ONLINE_LIST_STALE_MS = 60 * 1000;

type TabType = CommunityPageTab;

export const CommunityPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { t, dir } = useLocale();
  const { user } = useAuthContext();

  const {
    community,
    loading,
    error,
    isMember,
    isJoining,
    joinCommunity,
    refetch,
  } = useCommunity(id);

  // Heartbeat + online list: the members-only bottom bar shows the online count
  // and avatars, and the online sheet reuses this same instance (no extra reads).
  const presence = useCommunityPresence(isMember ? id : undefined, { heartbeat: isMember, loadList: isMember });

  const [activeTab, setActiveTab] = useState<TabType>('guidelines');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCreateMenuOpen, setIsCreateMenuOpen] = useState(false);
  const [isOnlineSheetOpen, setIsOnlineSheetOpen] = useState(false);

  // The online list is a one-time fetch, not a listener — opening the sheet refreshes
  // it only when the last fetch is old enough to matter (avoids a duplicate read
  // right after the page-open load).
  const onlineLoadedAtRef = useRef(0);
  useEffect(() => {
    if (!presence.loading) onlineLoadedAtRef.current = Date.now();
  }, [presence.loading]);

  const openOnlineSheet = () => {
    setIsOnlineSheetOpen(true);
    if (Date.now() - onlineLoadedAtRef.current > ONLINE_LIST_STALE_MS) presence.refetch();
  };

  // Safe back navigation logic (visitor mode top-right button)
  const handleBack = () => {
    if (location.key !== 'default') {
      navigate(-1);
    } else {
      navigate(ROUTES.DISCOVER, { replace: true });
    }
  };

  // Real back button for members (top-left) — visitors keep handleBack above.
  const memberGoBack = useSafeGoBack(ROUTES.DISCOVER);

  // Tabs Configuration
  const tabs: { key: TabType; label: string }[] = [
    { key: 'guidelines', label: t.tabGuidelines },
    { key: 'featured', label: t.tabFeatured },
    { key: 'latestNews', label: t.tabLatestNews },
    { key: 'publicChats', label: t.tabPublicChats },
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

  // 3. Community Not Found / Empty state
  if (!community) {
    return (
      <div className="min-h-screen bg-page flex flex-col items-center justify-center p-4">
        <EmptyState
          title={t.noDataYet}
          description={t.noSearchResultsDesc}
          action={{
            label: t.backToDiscover,
            onClick: () => navigate(ROUTES.DISCOVER, { replace: true }),
          }}
        />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-page text-white flex flex-col select-none relative pb-32"
      dir={dir}
    >
      {/* Top Hero Section: Cover Background + Overlay Gradient + Back Button */}
      <div className="relative w-full h-56 md:h-64 overflow-hidden shrink-0">
        {/* Cover Photo or Fallback BG */}
        {community.coverUrl ? (
          <img
            src={community.coverUrl}
            alt={community.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-b from-surface via-page to-page" />
        )}

        {/* Smooth Dark Gradient Overlays to melt cover into page background */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-page" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-page via-page/80 to-transparent" />

        {/* Member Mode: real back button (top-left) — visitors don't get this button, they only have the one below. */}
        {isMember && (
          <button
            type="button"
            onClick={memberGoBack}
            aria-label={t.goBack}
            className="absolute top-4 left-4 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 active:bg-black/80 backdrop-blur-md flex items-center justify-center text-white transition-colors cursor-pointer border border-subtle shadow-lg"
          >
            {dir === 'rtl' ? (
              <svg
                className="w-5 h-5 stroke-[2.5]"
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
                className="w-5 h-5 stroke-[2.5]"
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
        )}

        {/* Top-right button: visitors get safe-back (unchanged), members get the drawer trigger. */}
        <button
          type="button"
          onClick={isMember ? () => setIsDrawerOpen(true) : handleBack}
          aria-label={isMember ? t.openCommunityMenu : t.cancel}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 active:bg-black/80 backdrop-blur-md flex items-center justify-center text-white transition-colors cursor-pointer border border-subtle shadow-lg"
        >
          {isMember ? (
            <svg
              className="w-5 h-5 stroke-[2.5]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          ) : dir === 'rtl' ? (
            <svg
              className="w-5 h-5 stroke-[2.5]"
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
              className="w-5 h-5 stroke-[2.5]"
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

        {/* Community Info Header: Icon (with accent border) + Name + Member Count */}
        <div className="absolute bottom-2 inset-x-0 px-5 flex items-center gap-4 z-10">
          {/* Icon with turquoise border */}
          <div className="w-20 h-20 rounded-xl bg-surface border-2 border-accent overflow-hidden shadow-2xl shrink-0 flex items-center justify-center">
            {community.iconUrl ? (
              <img
                src={community.iconUrl}
                alt={community.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-surface flex items-center justify-center text-2xl font-semibold text-accent">
                {community.name.charAt(0) || 'C'}
              </div>
            )}
          </div>

          {/* Name & Activity & Count */}
          <div className="flex flex-col min-w-0">
            <h1 className="text-xl font-extrabold text-white truncate drop-shadow-md">
              {community.name}
            </h1>

            {/* Segmented Activity Bar (Visual indicator) */}
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-[11px] font-semibold text-secondary shrink-0">
                {t.activityLabel}
              </span>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: TOTAL_ACTIVITY_BARS }).map((_, idx) => {
                  const isFilled = idx < DEFAULT_FILLED_ACTIVITY_BARS;
                  return (
                    <div
                      key={idx}
                      className={`w-2.5 h-1.5 rounded-xs transition-colors ${
                        isFilled
                          ? 'bg-accent shadow-[0_0_6px_rgba(0,240,212,0.4)]'
                          : 'border border-subtle bg-transparent'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <p className="text-xs text-secondary font-semibold mt-1">
              {community.membersCount} {t.communityMemberCount}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Navigation Bar */}
      <div className="w-full border-b border-subtle bg-page px-4 sticky top-0 z-20 backdrop-blur-md">
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  // Members navigate to the real chat list (read requires community
                  // membership by security rule); non-members fall back to the same
                  // "no content yet" placeholder as the other unbuilt tabs.
                  if (tab.key === 'publicChats' && isMember && id) {
                    navigate(ROUTES.COMMUNITY_CHATS(id));
                    return;
                  }
                  setActiveTab(tab.key);
                }}
                className={`py-3.5 text-sm font-semibold transition-all relative whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'text-accent'
                    : 'text-secondary hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 inset-x-0 h-[2px] bg-accent rounded-t-full shadow-[0_-1px_6px_rgba(0,240,212,0.6)]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content Body */}
      <main className="flex-1 flex flex-col px-4 py-6">
        {activeTab === 'guidelines' ? (
          community.rules && community.rules.trim().length > 0 ? (
            <div className="w-full max-w-2xl mx-auto p-4 md:p-6 rounded-xl bg-surface/80 border border-subtle shadow-xl">
              <p className="text-sm md:text-base text-secondary leading-relaxed whitespace-pre-wrap font-normal break-words">
                {community.rules}
              </p>
            </div>
          ) : (
            <div className="py-12">
              <EmptyState
                title={t.noGuidelinesYet}
                description={t.noGuidelinesDesc}
              />
            </div>
          )
        ) : (activeTab === 'featured' || activeTab === 'latestNews') && id ? (
          <PostFeed
            key={activeTab}
            communityId={id}
            mode={activeTab === 'featured' ? 'featured' : 'latest'}
            isMember={isMember}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 rounded-xl bg-surface border border-subtle flex items-center justify-center text-secondary mb-4 shadow-xl">
              <svg
                className="w-7 h-7 stroke-[1.8]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <line x1="8" y1="8" x2="16" y2="8" />
                <line x1="8" y1="12" x2="16" y2="12" />
                <line x1="8" y1="16" x2="12" y2="16" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-secondary">
              {t.noContentYet}
            </p>
          </div>
        )}
      </main>

      {/* Visitor Mode Bottom Bar (Only for non-members) */}
      {!isMember && (
        <div className="fixed bottom-0 inset-x-0 z-30 bg-page/95 border-t border-subtle backdrop-blur-lg px-4 py-3 flex flex-col items-center gap-2 shadow-[0_-4px_24px_rgba(0,0,0,0.6)]">
          <p className="text-xs font-semibold text-secondary">
            {t.visitorMode}
          </p>
          <button
            type="button"
            onClick={joinCommunity}
            disabled={isJoining}
            className="w-full max-w-md h-12 rounded-xl bg-accent hover:bg-accent-hover active:bg-accent-active text-page font-extrabold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-accent/10 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
          >
            {isJoining ? (
              <Spinner size="sm" className="border-page border-t-transparent" />
            ) : (
              <span>{t.joinCommunityBtn}</span>
            )}
          </button>
        </div>
      )}

      {/* Member Mode: floating bottom bar + its create menu / online sheet */}
      {isMember && id && (
        <>
          <CommunityBottomBar
            communityId={id}
            currentUserId={user?.uid}
            currentUserAvatarUrl={user?.photoURL}
            currentUserName={user?.displayName}
            onlineMembers={presence.onlineMembers}
            onlineCount={presence.onlineCount}
            isCreateOpen={isCreateMenuOpen}
            onToggleCreate={() => setIsCreateMenuOpen((open) => !open)}
            onOpenOnline={openOnlineSheet}
            onOpenMenu={() => setIsDrawerOpen(true)}
          />
          <CommunityCreateMenuSheet
            isOpen={isCreateMenuOpen}
            onClose={() => setIsCreateMenuOpen(false)}
            communityId={id}
          />
          <OnlineActivitySheet
            isOpen={isOnlineSheetOpen}
            onClose={() => setIsOnlineSheetOpen(false)}
            communityId={id}
            membersCount={community.membersCount}
            onlineMembers={presence.onlineMembers}
            onlineLoading={presence.loading}
            onlineError={presence.error}
            onRetryOnline={presence.refetch}
            currentUserId={presence.currentUserId}
            followingIds={presence.followingIds}
            followPendingIds={presence.followPendingIds}
            onToggleFollow={presence.toggleFollow}
          />
        </>
      )}

      {/* Member Mode: side drawer (nav + community switcher rail) */}
      {isMember && id && (
        <CommunityDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          communityId={id}
          onNavigateTab={(tab) => {
            setActiveTab(tab);
            setIsDrawerOpen(false);
          }}
        />
      )}
    </div>
  );
};
