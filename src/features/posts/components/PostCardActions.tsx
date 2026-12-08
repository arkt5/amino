import React from 'react';
import { HeartIcon, CommentIcon, ShareIcon, DotsIcon } from './PostIcons.tsx';

interface PostCardActionsProps {
  liked: boolean;
  likesCount: number;
  commentsCount: number;
  canInteract: boolean;
  onToggleLike: () => void;
  onOpenComments: () => void;
  onOpenMenu: () => void;
}

/** Feed card footer (design photo_16): like, comments, share, ⋯. Share and ⋯ both open the actions sheet. */
export const PostCardActions: React.FC<PostCardActionsProps> = ({
  liked,
  likesCount,
  commentsCount,
  canInteract,
  onToggleLike,
  onOpenComments,
  onOpenMenu,
}) => (
  <div className="flex items-center gap-5 px-4 py-3 text-secondary">
    <button
      type="button"
      onClick={onToggleLike}
      disabled={!canInteract}
      className={`flex items-center gap-1.5 text-sm font-semibold cursor-pointer disabled:cursor-default ${
        liked ? 'text-danger' : 'hover:text-white'
      }`}
    >
      <HeartIcon className="w-6 h-6" filled={liked} />
      <span>{likesCount}</span>
    </button>
    <button type="button" onClick={onOpenComments} className="flex items-center gap-1.5 text-sm font-semibold cursor-pointer hover:text-white">
      <CommentIcon className="w-6 h-6" />
      <span>{commentsCount}</span>
    </button>
    <button type="button" onClick={onOpenMenu} className="cursor-pointer hover:text-white">
      <ShareIcon className="w-6 h-6" />
    </button>
    <button type="button" onClick={onOpenMenu} className="ms-auto cursor-pointer hover:text-white">
      <DotsIcon className="w-6 h-6" />
    </button>
  </div>
);
