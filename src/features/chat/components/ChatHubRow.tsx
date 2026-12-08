import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { formatRelativeTime } from '../../../core/utils/formatRelativeTime.ts';
import { useLongPress } from '../../../core/hooks/useLongPress.ts';
import { ChatEntity } from '../types/chat.types.ts';
import { PublicUserProfile } from '../../../core/services/userProfileService.ts';

interface ChatHubRowProps {
  chat: ChatEntity;
  otherParticipant?: PublicUserProfile;
  onClick: () => void;
  onLongPress: () => void;
}

export const ChatHubRow: React.FC<ChatHubRowProps> = ({ chat, otherParticipant, onClick, onLongPress }) => {
  const { t, locale } = useLocale();
  const { handlers } = useLongPress({ onLongPress, onClick });

  const isPrivate = chat.type === 'private';
  const displayName = isPrivate
    ? otherParticipant?.displayName || otherParticipant?.username || ''
    : chat.name;
  const avatarUrl = isPrivate ? otherParticipant?.avatarUrl : chat.iconUrl;
  const subtitle = chat.lastMessageText || (isPrivate ? '' : `${chat.membersCount} ${t.communityMemberCount}`);

  return (
    <button
      type="button"
      {...handlers}
      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/[0.03] transition-colors cursor-pointer text-start border-b border-subtle"
    >
      <div className="w-12 h-12 rounded-full bg-elevated border border-subtle overflow-hidden shrink-0 flex items-center justify-center text-sm font-bold text-secondary">
        {avatarUrl ? (
          <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          (displayName || '?').charAt(0)
        )}
      </div>

      <div className="flex-1 min-w-0 text-start">
        <p className="text-sm font-bold text-white truncate">{displayName}</p>
        <p className="text-xs text-secondary truncate mt-0.5">{subtitle}</p>
      </div>

      <span className="text-[10.5px] text-muted shrink-0">
        {formatRelativeTime(chat.lastMessageAt, locale)}
      </span>
    </button>
  );
};
