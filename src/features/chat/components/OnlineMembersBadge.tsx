import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';

interface OnlineMembersBadgeProps {
  count: number;
  avatarUrls: string[];
  onClick: () => void;
}

/**
 * Floating entry point into OnlineMembersPage — shown on the chat hub
 * screens (ChatHubPage, CommunityMyChatsPage) whenever at least one member
 * is currently online. Reads from the same useCommunityPresence(communityId,
 * { heartbeat: true }) call those pages already make for their own
 * heartbeat, so this costs no extra read.
 */
export const OnlineMembersBadge: React.FC<OnlineMembersBadgeProps> = ({ count, avatarUrls, onClick }) => {
  const { t } = useLocale();

  if (count === 0) return null;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${count} ${t.onlineMembersTitle}`}
      className="fixed bottom-20 end-4 z-20 flex items-center gap-2 pe-3.5 ps-1.5 py-1.5 rounded-full bg-elevated border border-subtle shadow-lg hover:bg-white/5 transition-colors cursor-pointer"
    >
      <div className="flex items-center -space-x-2 rtl:space-x-reverse">
        {avatarUrls.slice(0, 2).map((url, i) => (
          <div
            key={i}
            className="w-6 h-6 rounded-full overflow-hidden border-2 border-elevated bg-surface"
            style={{ zIndex: 2 - i }}
          >
            {url && <img src={url} alt="" className="w-full h-full object-cover" />}
          </div>
        ))}
      </div>
      <span className="inline-block w-2 h-2 rounded-full bg-success shrink-0" />
      <span className="text-xs font-bold text-white whitespace-nowrap">
        {count} {t.onlineMembersTitle}
      </span>
    </button>
  );
};
