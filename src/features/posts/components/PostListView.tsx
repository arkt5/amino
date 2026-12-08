import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { EmptyState } from '../../../core/components/EmptyState.tsx';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { ROUTES } from '../../../core/routes/routes.ts';
import { usePostViews } from '../hooks/usePostViews.ts';
import { FeedMode, PostEntity } from '../types/post.types.ts';
import { PostCard } from './PostCard.tsx';
import { PostGridCard } from './PostGridCard.tsx';
import { PostActionsLayer } from './PostActionsLayer.tsx';

export type PostViewsController = ReturnType<typeof usePostViews<unknown>>;

interface PostListViewProps {
  communityId: string;
  feed: PostViewsController;
  /** 'featured' lays the top post out as a full card and the rest as a grid. */
  mode: FeedMode;
  /** Only members can like/comment/vote; visitors can browse. */
  isMember: boolean;
  emptyTitle: string;
  emptyDescription: string;
}

export const PostListView: React.FC<PostListViewProps> = ({
  communityId,
  feed,
  mode,
  isMember,
  emptyTitle,
  emptyDescription,
}) => {
  const navigate = useNavigate();
  const { showToastKey } = useToast();
  const [menuPost, setMenuPost] = useState<PostEntity | null>(null);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const { loadMore, hasMore } = feed;
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) void loadMore();
    }, { rootMargin: '300px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMore, hasMore]);

  if (feed.loading) {
    return (
      <div className="flex-1 flex items-center justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }
  if (feed.error) {
    return (
      <div className="py-8 px-4">
        <ErrorState message={feed.error} onRetry={feed.refetch} />
      </div>
    );
  }
  if (feed.views.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="flex flex-col">
      {feed.views.map((view, index) => {
        // "Featured": the top post as a full card, the rest as a two-column grid below it.
        if (mode === 'featured' && index > 0) return null;
        return (
          <PostCard
            key={view.post.id}
            view={view}
            author={feed.profiles[view.post.authorId]}
            canInteract={isMember}
            onOpen={() => navigate(ROUTES.COMMUNITY_POST(communityId, view.post.id))}
            onOpenAuthor={() => navigate(ROUTES.COMMUNITY_MEMBER(communityId, view.post.authorId))}
            onToggleLike={() => (isMember ? void feed.toggleLike(view.post.id) : showToastKey('postJoinToInteract', 'error'))}
            onVote={(optionId) =>
              isMember ? void feed.vote(view.post.id, optionId) : showToastKey('postJoinToInteract', 'error')
            }
            onOpenMenu={() => setMenuPost(view.post)}
          />
        );
      })}

      {mode === 'featured' && feed.views.length > 1 && (
        <div className="grid grid-cols-2 gap-3 p-3">
          {feed.views.slice(1).map((view) => (
            <PostGridCard
              key={view.post.id}
              view={view}
              author={feed.profiles[view.post.authorId]}
              onOpen={() => navigate(ROUTES.COMMUNITY_POST(communityId, view.post.id))}
            />
          ))}
        </div>
      )}

      <div ref={sentinelRef} className="h-1" />
      {feed.loadingMore && (
        <div className="py-4 flex justify-center">
          <Spinner size="md" />
        </div>
      )}

      <PostActionsLayer
        communityId={communityId}
        menuPost={menuPost}
        onCloseMenu={() => setMenuPost(null)}
        canDelete={feed.canDelete}
        onRequestDelete={feed.openDeleteConfirm}
        deleteConfirmOpen={feed.deleteConfirmPostId !== null}
        deleting={feed.deleting}
        onConfirmDelete={() => void feed.confirmDelete()}
        onCloseDelete={feed.closeDeleteConfirm}
      />
    </div>
  );
};
