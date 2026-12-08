import React from 'react';
import { PublicUserProfile } from '../../../core/services/userProfileService.ts';
import { PostView } from '../types/post.types.ts';
import { PostAuthorRow } from './PostAuthorRow.tsx';
import { PostCardActions } from './PostCardActions.tsx';
import { PostTypeBadge } from './PostTypeBadge.tsx';
import { PollView } from './PollView.tsx';
import { blogSnippet } from '../utils/blogSnippet.ts';
import { QUESTION_BG_WASH } from './postBackground.ts';

interface PostCardProps {
  view: PostView;
  author?: PublicUserProfile;
  canInteract: boolean;
  onOpen: () => void;
  onOpenAuthor: () => void;
  onToggleLike: () => void;
  onVote: (optionId: string) => void;
  onOpenMenu: () => void;
}

/** Full-width feed card ("latest news" list). */
export const PostCard: React.FC<PostCardProps> = ({
  view,
  author,
  canInteract,
  onOpen,
  onOpenAuthor,
  onToggleLike,
  onVote,
  onOpenMenu,
}) => {
  const { post } = view;

  return (
    <article
      className={`border-b border-subtle ${
        post.type === 'question' && post.bgColorKey ? QUESTION_BG_WASH[post.bgColorKey] : 'bg-surface'
      }`}
    >
      <div className="px-4 pt-4 pb-3">
        <PostAuthorRow author={author} createdAt={post.createdAt} onOpenAuthor={onOpenAuthor} />
      </div>

      <button type="button" onClick={onOpen} className="w-full text-start cursor-pointer block">
        {post.title && (
          <div className="px-4 pb-3 flex items-start gap-2">
            <h3 className="flex-1 min-w-0 text-base font-extrabold text-white break-words">{post.title}</h3>
            <PostTypeBadge type={post.type} />
          </div>
        )}
        {(post.type === 'question' || post.type === 'poll') && post.description && (
          <p className="px-4 pb-3 text-sm text-secondary line-clamp-3 break-words">{post.description}</p>
        )}
        {post.type === 'blog' && post.coverUrl && (
          <img src={post.coverUrl} alt={post.title} loading="lazy" className="w-full max-h-[50dvh] object-cover" />
        )}
        {post.type === 'blog' && (
          <p className="px-4 py-3 text-sm text-secondary line-clamp-3 break-words">{blogSnippet(post.blocks)}</p>
        )}
        {(post.type === 'image' || post.type === 'question') && post.imageUrls[0] && (
          <div className="relative">
            <img src={post.imageUrls[0]} alt={post.title} loading="lazy" className="w-full max-h-[70dvh] object-cover" />
            {post.imageUrls.length > 1 && (
              <span className="absolute bottom-3 end-3 px-2 py-0.5 rounded-full bg-black/70 text-white text-xs font-bold">
                1/{post.imageUrls.length}
              </span>
            )}
          </div>
        )}
      </button>

      {post.type === 'poll' && (
        // Outside the card's open-detail button: options are buttons themselves.
        <PollView
          post={post}
          myVoteOptionId={view.myVoteOptionId}
          canVote={canInteract && !view.myVoteOptionId && (post.endsAt ?? 0) > Date.now()}
          onVote={onVote}
        />
      )}

      <PostCardActions
        liked={view.liked}
        likesCount={post.likesCount}
        commentsCount={post.commentsCount}
        canInteract={canInteract}
        onToggleLike={onToggleLike}
        onOpenComments={onOpen}
        onOpenMenu={onOpenMenu}
      />
    </article>
  );
};
