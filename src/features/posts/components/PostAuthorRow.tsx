import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { formatRelativeTime } from '../../../core/utils/formatRelativeTime.ts';
import { PublicUserProfile } from '../../../core/services/userProfileService.ts';

interface PostAuthorRowProps {
  author?: PublicUserProfile;
  createdAt: number;
  onOpenAuthor?: () => void;
  /** Larger avatar/name for detail headers. */
  size?: 'sm' | 'md';
}

export const PostAuthorRow: React.FC<PostAuthorRowProps> = ({ author, createdAt, onOpenAuthor, size = 'sm' }) => {
  const { locale } = useLocale();
  const name = author?.displayName || author?.username || '';
  const avatar = size === 'md' ? 'w-11 h-11' : 'w-9 h-9';

  return (
    <button
      type="button"
      onClick={onOpenAuthor}
      disabled={!onOpenAuthor}
      className="flex items-center gap-2.5 min-w-0 text-start cursor-pointer disabled:cursor-default"
    >
      <span className={`${avatar} rounded-full overflow-hidden bg-elevated border border-subtle flex items-center justify-center shrink-0`}>
        {author?.avatarUrl ? (
          <img src={author.avatarUrl} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-sm font-bold text-accent">{(name || '?').charAt(0)}</span>
        )}
      </span>
      <span className="flex flex-col min-w-0">
        <span className="flex items-center gap-1.5 min-w-0">
          {typeof author?.level === 'number' && (
            <span className="shrink-0 px-1.5 rounded-md bg-accent/15 text-accent text-[10px] font-extrabold leading-4">
              {author.level}
            </span>
          )}
          <span className="text-sm font-bold text-accent truncate">{name}</span>
        </span>
        <span className="text-[11px] font-semibold text-muted">{formatRelativeTime(createdAt, locale)}</span>
      </span>
    </button>
  );
};
