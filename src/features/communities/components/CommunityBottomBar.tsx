import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { ROUTES } from '../../../core/routes/routes.ts';
import { CommunityMemberCard } from '../hooks/useCommunityMembers.ts';

interface CommunityBottomBarProps {
  communityId: string;
  currentUserId?: string;
  currentUserAvatarUrl?: string | null;
  currentUserName?: string | null;
  onlineMembers: CommunityMemberCard[];
  onlineCount: number;
  isCreateOpen: boolean;
  onToggleCreate: () => void;
  onOpenOnline: () => void;
  onOpenMenu: () => void;
}

const MAX_ONLINE_AVATARS = 2;

const iconProps = {
  className: 'w-6 h-6',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

const ChatsIcon: React.FC = () => (
  <svg {...iconProps}>
    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
  </svg>
);
const MenuIcon: React.FC = () => (
  <svg {...iconProps}>
    <line x1="4" y1="7" x2="20" y2="7" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="17" x2="20" y2="17" />
  </svg>
);
const PlusIcon: React.FC = () => (
  <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const CloseIcon: React.FC = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="6" y1="6" x2="18" y2="18" />
    <line x1="18" y1="6" x2="6" y2="18" />
  </svg>
);
const PeopleIcon: React.FC = () => (
  <svg {...iconProps}>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3 20a6 6 0 0 1 12 0" />
    <circle cx="17" cy="9" r="2.4" />
    <path d="M16 14.2A5 5 0 0 1 21 19" />
  </svg>
);

const Avatar: React.FC<{ url?: string | null; name?: string | null; className?: string }> = ({
  url,
  name,
  className = 'w-7 h-7',
}) => (
  <span
    className={`${className} rounded-full overflow-hidden bg-elevated border border-subtle flex items-center justify-center shrink-0`}
  >
    {url ? (
      <img src={url} alt={name || ''} className="w-full h-full object-cover" />
    ) : (
      <span className="text-xs font-bold text-accent">{(name || '?').charAt(0)}</span>
    )}
  </span>
);

/**
 * Members-only floating bar on CommunityPage (design photo_10/photo_16).
 * Physical order is fixed (dir="ltr" row) like the drawer's rail: me, chats,
 * "+", online, menu — the design is not mirrored per locale. Sits at z-30;
 * `isCreateOpen` lifts it to z-50 so it stays visible above the create menu's
 * z-40 dim layer while its "+" acts as the close button.
 */
export const CommunityBottomBar: React.FC<CommunityBottomBarProps> = ({
  communityId,
  currentUserId,
  currentUserAvatarUrl,
  currentUserName,
  onlineMembers,
  onlineCount,
  isCreateOpen,
  onToggleCreate,
  onOpenOnline,
  onOpenMenu,
}) => {
  const { t } = useLocale();
  const navigate = useNavigate();

  const itemClass =
    'flex-1 min-w-0 flex flex-col items-center justify-center gap-1 py-2 text-secondary hover:text-white transition-colors cursor-pointer';

  return (
    <div
      dir="ltr"
      className={`fixed bottom-4 inset-x-4 mx-auto max-w-md ${isCreateOpen ? 'z-50' : 'z-30'} bg-surface/95 border border-subtle rounded-full backdrop-blur-lg shadow-[0_8px_32px_rgba(0,0,0,0.6)] px-3 flex items-center`}
    >
      <button
        type="button"
        disabled={!currentUserId}
        onClick={() => currentUserId && navigate(ROUTES.COMMUNITY_MEMBER(communityId, currentUserId))}
        className={itemClass}
      >
        <Avatar url={currentUserAvatarUrl} name={currentUserName} className="w-7 h-7" />
        <span className="text-[11px] font-semibold">{t.barMeLabel}</span>
      </button>

      <button type="button" onClick={() => navigate(ROUTES.COMMUNITY_MY_CHATS(communityId))} className={itemClass}>
        <ChatsIcon />
        <span className="text-[11px] font-semibold">{t.barChatsLabel}</span>
      </button>

      <div className="flex-1 min-w-0 flex items-center justify-center">
        <button
          type="button"
          onClick={onToggleCreate}
          aria-label={isCreateOpen ? t.cancel : t.barCreateAria}
          aria-expanded={isCreateOpen}
          className="-my-4 w-14 h-14 rounded-full bg-accent hover:bg-accent-hover active:bg-accent-active text-page flex items-center justify-center border-4 border-page shadow-lg transition-colors cursor-pointer"
        >
          {isCreateOpen ? <CloseIcon /> : <PlusIcon />}
        </button>
      </div>

      <button type="button" onClick={onOpenOnline} className={itemClass}>
        <span className="relative h-7 flex items-center">
          {onlineMembers.length === 0 && <PeopleIcon />}
          {onlineMembers.slice(0, MAX_ONLINE_AVATARS).map((m, index) => (
            <span key={m.uid} className={index > 0 ? '-ms-3' : ''}>
              <Avatar url={m.avatarUrl} name={m.displayName} />
            </span>
          ))}
          {onlineCount > 0 && (
            <span className="absolute -top-1.5 -start-1 min-w-4 h-4 px-1 rounded-full bg-success text-page text-[10px] font-extrabold flex items-center justify-center">
              {onlineCount}
            </span>
          )}
        </span>
        <span className="text-[11px] font-semibold">{t.barOnlineLabel}</span>
      </button>

      <button type="button" onClick={onOpenMenu} className={itemClass}>
        <MenuIcon />
        <span className="text-[11px] font-semibold">{t.barMenuLabel}</span>
      </button>
    </div>
  );
};
