import React from 'react';
import { PostType } from '../types/post.types.ts';

/** Small type marker next to a feed card's title (design photo_16/photo_21): "?" for questions, bars for polls. */
export const PostTypeBadge: React.FC<{ type: PostType }> = ({ type }) => {
  if (type === 'question') {
    return (
      <span className="shrink-0 w-6 h-6 rounded-md bg-warning text-page flex items-center justify-center text-sm font-black">?</span>
    );
  }
  if (type === 'poll') {
    return (
      <span className="shrink-0 w-6 h-6 text-badge-blue flex items-center justify-center">
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
          <rect x="3" y="12" width="4.5" height="9" rx="1" />
          <rect x="9.75" y="4" width="4.5" height="17" rx="1" />
          <rect x="16.5" y="9" width="4.5" height="12" rx="1" />
        </svg>
      </span>
    );
  }
  return null;
};
