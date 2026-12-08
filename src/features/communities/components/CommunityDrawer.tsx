import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { ROUTES } from '../../../core/routes/routes.ts';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { useJoinedCommunities } from '../hooks/useJoinedCommunities.ts';
import { CommunityPageTab } from '../types/communities.types.ts';

interface CommunityDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  communityId: string;
  onNavigateTab: (tab: CommunityPageTab) => void;
}

const HomeIcon: React.FC = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 11.5 12 4l9 7.5" />
    <path d="M5.5 10v9a1 1 0 0 0 1 1H17.5a1 1 0 0 0 1-1v-9" />
  </svg>
);

const GuidelinesIcon: React.FC = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <line x1="8" y1="8" x2="16" y2="8" />
    <line x1="8" y1="12" x2="16" y2="12" />
    <line x1="8" y1="16" x2="12" y2="16" />
  </svg>
);

const MyChatsIcon: React.FC = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
  </svg>
);

const PublicChatsIcon: React.FC = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="8" cy="9" r="4" />
    <circle cx="16" cy="15" r="2.2" />
  </svg>
);

const MembersIcon: React.FC = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="3.2" />
    <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
  </svg>
);

const SavedPostsIcon: React.FC = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 3.5h12v17l-6-4.2-6 4.2Z" />
  </svg>
);

const PlusIcon: React.FC = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

export const CommunityDrawer: React.FC<CommunityDrawerProps> = ({
  isOpen,
  onClose,
  communityId,
  onNavigateTab,
}) => {
  const { t, dir } = useLocale();
  const { user } = useAuthContext();
  const navigate = useNavigate();

  // Subscription only runs while the drawer is open.
  const { communities, loading } = useJoinedCommunities(isOpen);

  if (!isOpen) return null;

  const handleSwitchCommunity = (targetId: string) => {
    onClose();
    if (targetId !== communityId) {
      navigate(ROUTES.COMMUNITY(targetId));
    }
  };

  const navItems: { key: string; icon: React.ReactNode; label: string; onClick: () => void }[] = [
    { key: 'home', icon: <HomeIcon />, label: t.drawerHomeLabel, onClick: onClose },
    {
      key: 'guidelines',
      icon: <GuidelinesIcon />,
      label: t.tabGuidelines,
      onClick: () => onNavigateTab('guidelines'),
    },
    {
      key: 'myChats',
      icon: <MyChatsIcon />,
      label: t.drawerMyChatsLabel,
      onClick: () => {
        onClose();
        navigate(ROUTES.COMMUNITY_MY_CHATS(communityId));
      },
    },
    {
      key: 'publicChats',
      icon: <PublicChatsIcon />,
      label: t.tabPublicChats,
      onClick: () => {
        onClose();
        navigate(ROUTES.COMMUNITY_CHATS(communityId));
      },
    },
    {
      key: 'members',
      icon: <MembersIcon />,
      label: t.drawerAllMembersLabel,
      onClick: () => {
        onClose();
        navigate(ROUTES.COMMUNITY_MEMBERS(communityId));
      },
    },
    {
      key: 'savedPosts',
      icon: <SavedPostsIcon />,
      label: t.drawerSavedPostsLabel,
      onClick: () => {
        onClose();
        navigate(ROUTES.COMMUNITY_SAVED_POSTS(communityId));
      },
    },
  ];

  return (
    <div className="fixed inset-0 z-40">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel: anchored to the physical right edge regardless of locale. */}
      <div className="absolute inset-y-0 right-0 w-[82%] max-w-xs bg-surface shadow-2xl flex">
        {/*
          This inner row's dir is fixed to ltr on purpose: the nav list / switcher
          rail split is a physical layout decision (rail flush against the panel's
          outer edge), not a text-flow one, so it must not mirror with the app locale.
        */}
        <div className="flex-1 min-w-0 flex" dir="ltr">
          {/* Nav List (physical inner side) */}
          <div className="flex-1 min-w-0 flex flex-col overflow-y-auto" dir={dir}>
            {/* Header: current user avatar + name */}
            <div className="px-5 pt-6 pb-4 border-b border-subtle flex flex-col items-start gap-3">
              <div className="w-16 h-16 rounded-full border-2 border-accent overflow-hidden bg-elevated flex items-center justify-center shrink-0">
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || ''}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xl font-bold text-accent">
                    {(user?.displayName || '?').charAt(0)}
                  </span>
                )}
              </div>
              <p className="text-base font-bold text-white truncate w-full">
                {user?.displayName}
              </p>
              <button
                type="button"
                className="px-4 py-1.5 rounded-full border border-accent text-accent text-xs font-semibold cursor-pointer hover:bg-accent/10 transition-colors"
              >
                {t.drawerSignInPlaceholder}
              </button>
            </div>

            {/* Nav Items */}
            <nav className="flex-1 py-2">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={item.onClick}
                  className="w-full flex items-center gap-3 px-5 py-3 text-secondary hover:text-white hover:bg-elevated transition-colors cursor-pointer text-sm font-semibold"
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Community Switcher Rail (physical outer side, flush with panel edge) */}
          <div className="w-16 shrink-0 border-l border-subtle flex flex-col items-center gap-3 py-6 overflow-y-auto">
            {loading ? (
              <Spinner size="sm" />
            ) : (
              communities.map((c) => {
                const isActive = c.id === communityId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSwitchCommunity(c.id)}
                    aria-label={c.name}
                    className={`w-11 h-11 rounded-xl overflow-hidden shrink-0 border-2 transition-colors cursor-pointer ${
                      isActive ? 'border-accent' : 'border-transparent'
                    }`}
                  >
                    {c.iconUrl ? (
                      <img src={c.iconUrl} alt={c.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-elevated flex items-center justify-center text-xs font-bold text-secondary">
                        {c.name.charAt(0)}
                      </div>
                    )}
                  </button>
                );
              })
            )}

            <button
              type="button"
              onClick={() => {
                onClose();
                navigate(ROUTES.SETTINGS_COMMUNITIES);
              }}
              aria-label={t.menuYourCommunities}
              className="w-11 h-11 rounded-xl border border-dashed border-subtle flex items-center justify-center text-secondary hover:text-accent hover:border-accent transition-colors cursor-pointer shrink-0"
            >
              <PlusIcon />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
