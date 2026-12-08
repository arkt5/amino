import React from 'react';
import { PublicUserProfile } from '../../../core/services/userProfileService.ts';
import { PostView } from '../types/post.types.ts';
import { HeartIcon, CommentIcon } from './PostIcons.tsx';

interface PostGridCardProps {
  view: PostView;
  author?: PublicUserProfile;
  onOpen: () => void;
}

/** Compact two-column card used by the "featured" tab (design photo_16 grid). */
export const PostGridCard: React.FC<PostGridCardProps> = ({ view, author, onOpen }) => {
  const { post } = view;
  const cover = post.type === 'blog' ? post.coverUrl : post.imageUrls[0];
  const name = author?.displayName || author?.username || '';

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex flex-col bg-surface border border-subtle rounded-lg overflow-hidden text-start cursor-pointer hover:border-accent/50 transition-colors"
    >
      <div className="aspect-square bg-elevated flex items-center justify-center overflow-hidden">
        {cover ? (
          <img src={cover} alt={post.title} loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <span className="px-3 text-center text-sm font-extrabold text-white line-clamp-4 break-words">{post.title}</span>
        )}
      </div>
      <div className="p-2.5 flex flex-col gap-2">
        {cover && <span className="text-sm font-bold text-white line-clamp-2 break-words">{post.title}</span>}
        <div className="flex items-center gap-2 text-secondary text-xs font-semibold">
          <span className="w-6 h-6 rounded-full overflow-hidden bg-elevated border border-subtle flex items-center justify-center shrink-0">
            {author?.avatarUrl ? (
              <img src={author.avatarUrl} alt={name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-[10px] font-bold text-accent">{(name || '?').charAt(0)}</span>
            )}
          </span>
          <span className="flex items-center gap-1 ms-auto">
            <CommentIcon className="w-4 h-4" />
            {post.commentsCount}
          </span>
          <span className="flex items-center gap-1">
            <HeartIcon className="w-4 h-4" filled={view.liked} />
            {post.likesCount}
          </span>
        </div>
      </div>
    </button>
  );
};
