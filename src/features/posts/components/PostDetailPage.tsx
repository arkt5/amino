import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { EmptyState } from '../../../core/components/EmptyState.tsx';
import { useSafeGoBack } from '../../../core/hooks/useSafeGoBack.ts';
import { ROUTES } from '../../../core/routes/routes.ts';
import { useCommunity } from '../../communities/index.ts';
import { usePostDetail } from '../hooks/usePostDetail.ts';
import { PostEntity, PostType } from '../types/post.types.ts';
import { PostAuthorRow } from './PostAuthorRow.tsx';
import { PostCommentsSection } from './PostCommentsSection.tsx';
import { PostActionsLayer } from './PostActionsLayer.tsx';
import { PostImageCarousel } from './PostImageCarousel.tsx';
import { PostTypeBadge } from './PostTypeBadge.tsx';
import { PollView } from './PollView.tsx';
import { BlogDetailBody } from './BlogDetailBody.tsx';
import { QUESTION_BG_WASH } from './postBackground.ts';
import { HeartIcon, BookmarkIcon, ChevronIcon, DotsIcon } from './PostIcons.tsx';

export const PostDetailPage: React.FC = () => {
  const { communityId, postId } = useParams<{ communityId: string; postId: string }>();
  const { t, dir } = useLocale();
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const { showToastKey } = useToast();
  const goBack = useSafeGoBack(communityId ? ROUTES.COMMUNITY(communityId) : ROUTES.DISCOVER);

  const { isMember } = useCommunity(communityId);
  const detail = usePostDetail(communityId, postId);
  const { view, comments } = detail;
  const [menuPost, setMenuPost] = useState<PostEntity | null>(null);

  const titles: Record<PostType, string> = {
    image: t.postTypeImageTitle,
    question: t.postTypeQuestionTitle,
    poll: t.postTypePollTitle,
    blog: t.postTypeBlogTitle,
  };

  const header = (
    <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md px-4 py-3.5 border-b border-subtle flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={goBack}
        aria-label={t.goBack}
        className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 text-white/90 hover:text-white transition-colors cursor-pointer"
      >
        <ChevronIcon direction="start" dir={dir} />
      </button>
      <h1 className="flex-1 text-base font-semibold text-white text-center truncate">
        {view ? titles[view.post.type] : ''}
      </h1>
      {view ? (
        <button
          type="button"
          onClick={() => setMenuPost(view.post)}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 text-white/90 hover:text-white transition-colors cursor-pointer"
        >
          <DotsIcon />
        </button>
      ) : (
        <div className="w-9 h-9" />
      )}
    </header>
  );

  if (detail.loading) {
    return (
      <div className="min-h-screen bg-page flex flex-col" dir={dir}>
        {header}
        <div className="flex-1 flex items-center justify-center">
          <Spinner size="lg" />
        </div>
      </div>
    );
  }
  if (detail.error) {
    return (
      <div className="min-h-screen bg-page flex flex-col" dir={dir}>
        {header}
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-sm">
            <ErrorState message={detail.error} onRetry={detail.refetch} />
          </div>
        </div>
      </div>
    );
  }
  if (!view || !communityId) {
    return (
      <div className="min-h-screen bg-page flex flex-col" dir={dir}>
        {header}
        <EmptyState title={t.postNotFoundTitle} description={t.postNotFoundDesc} />
      </div>
    );
  }

  const { post } = view;
  const author = detail.profiles[post.authorId];

  return (
    <div
      className={`relative z-0 min-h-screen text-white flex flex-col pb-24 ${
        post.type === 'question' && post.bgColorKey ? QUESTION_BG_WASH[post.bgColorKey] : 'bg-page'
      }`}
      dir={dir}
    >
      {/* Blog cover as a page-wide fixed backdrop. The root is `relative z-0` on purpose: it
          creates the stacking context that keeps this -z-10 layer above the page background. */}
      {post.type === 'blog' && post.coverUrl && (
        <>
          <img src={post.coverUrl} alt="" className="fixed inset-0 -z-10 w-full h-full object-cover pointer-events-none" />
          <div className="fixed inset-0 -z-10 bg-page/70 pointer-events-none" />
        </>
      )}

      {header}

      <main className="flex-1 flex flex-col">
        {post.type === 'blog' ? (
          <BlogDetailBody
            communityId={communityId}
            view={view}
            author={author}
            likerIds={detail.likerIds}
            likerProfiles={detail.likerProfiles}
            onToggleLike={() => (isMember ? void detail.toggleLike(post.id) : showToastKey('postJoinToInteract', 'error'))}
          />
        ) : (
          <>
            <div className="px-4 py-4 flex flex-col gap-3">
              <PostAuthorRow
                author={author}
                createdAt={post.createdAt}
                size="md"
                onOpenAuthor={() => navigate(ROUTES.COMMUNITY_MEMBER(communityId, post.authorId))}
              />
              {post.title && (
                <div className="flex items-start gap-2">
                  <h2 className="flex-1 min-w-0 text-lg font-extrabold text-white break-words">{post.title}</h2>
                  <PostTypeBadge type={post.type} />
                </div>
              )}
              {(post.type === 'question' || post.type === 'poll') && post.description && (
                <p className="text-sm text-white/90 whitespace-pre-wrap break-words">{post.description}</p>
              )}
            </div>

            {(post.type === 'image' || post.type === 'question') && post.imageUrls.length > 0 && (
              <PostImageCarousel urls={post.imageUrls} alt={post.title} />
            )}

            {post.type === 'poll' && (
              <PollView
                post={post}
                myVoteOptionId={view.myVoteOptionId}
                canVote={isMember && !view.myVoteOptionId && (post.endsAt ?? 0) > Date.now()}
                onVote={(optionId) =>
                  isMember ? void detail.vote(post.id, optionId) : showToastKey('postJoinToInteract', 'error')
                }
              />
            )}
          </>
        )}

        <PostCommentsSection
          communityId={communityId}
          comments={comments}
          variant={post.type === 'question' ? 'answers' : 'comments'}
          isMember={isMember}
          currentUserAvatarUrl={user?.photoURL}
        />
      </main>

      {/* Bottom action bar: like + save (no "support"/coins — no economy in this project). */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-page/95 border-t border-subtle backdrop-blur-lg">
        <div className="max-w-md mx-auto flex items-center justify-around py-2">
          <button
            type="button"
            onClick={() => (isMember ? void detail.toggleLike(post.id) : showToastKey('postJoinToInteract', 'error'))}
            className={`flex flex-col items-center gap-0.5 px-8 py-1 cursor-pointer ${view.liked ? 'text-danger' : 'text-secondary hover:text-white'}`}
          >
            <span className="flex items-center gap-1.5 text-sm font-bold">
              <HeartIcon className="w-7 h-7" filled={view.liked} />
              {post.likesCount > 0 && post.likesCount}
            </span>
            <span className="text-[11px] font-semibold">{t.postLikeBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => (isMember ? void detail.toggleSave(post.id) : showToastKey('postJoinToInteract', 'error'))}
            className={`flex flex-col items-center gap-0.5 px-8 py-1 cursor-pointer ${view.saved ? 'text-accent' : 'text-secondary hover:text-white'}`}
          >
            <BookmarkIcon className="w-7 h-7" filled={view.saved} />
            <span className="text-[11px] font-semibold">{t.postSaveBtn}</span>
          </button>
        </div>
      </div>

      <PostActionsLayer
        communityId={communityId}
        menuPost={menuPost}
        onCloseMenu={() => setMenuPost(null)}
        canDelete={detail.canDelete}
        onRequestDelete={detail.openDeleteConfirm}
        deleteConfirmOpen={detail.deleteConfirmPostId !== null}
        deleting={detail.deleting}
        onConfirmDelete={() => {
          void detail.confirmDelete().then((deleted) => {
            if (deleted) navigate(ROUTES.COMMUNITY(communityId), { replace: true });
          });
        }}
        onCloseDelete={detail.closeDeleteConfirm}
      />
    </div>
  );
};
