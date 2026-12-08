import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { ConfirmModal } from '../../../core/components/ConfirmModal.tsx';
import { formatRelativeTime } from '../../../core/utils/formatRelativeTime.ts';
import { ROUTES } from '../../../core/routes/routes.ts';
import { MAX_COMMENT_LENGTH } from '../types/post.types.ts';
import { usePostComments } from '../hooks/usePostComments.ts';
import { TrashIcon } from './PostIcons.tsx';

interface PostCommentsSectionProps {
  communityId: string;
  comments: ReturnType<typeof usePostComments>;
  /** Questions call their comments "answers". */
  variant: 'comments' | 'answers';
  isMember: boolean;
  currentUserAvatarUrl?: string | null;
}

/** Flat comment list + composer (no replies, no comment likes — see the posts spec). */
export const PostCommentsSection: React.FC<PostCommentsSectionProps> = ({
  communityId,
  comments: c,
  variant,
  isMember,
  currentUserAvatarUrl,
}) => {
  const { t, locale } = useLocale();
  const navigate = useNavigate();
  const isAnswers = variant === 'answers';

  return (
    <section>
      <h2 className="px-4 py-3 bg-elevated/60 text-sm font-extrabold text-white">
        {isAnswers ? t.postAnswersTitle : t.postCommentsTitle}
      </h2>

      {isMember ? (
        <div className="px-4 py-3 flex items-start gap-3">
          <span className="w-9 h-9 rounded-full overflow-hidden bg-elevated border border-subtle shrink-0">
            {currentUserAvatarUrl && <img src={currentUserAvatarUrl} alt="" className="w-full h-full object-cover" />}
          </span>
          <div className="flex-1 min-w-0 flex flex-col gap-2">
            <textarea
              value={c.draft}
              onChange={(e) => c.setDraft(e.target.value)}
              maxLength={MAX_COMMENT_LENGTH}
              rows={2}
              placeholder={isAnswers ? t.postAnswerPlaceholder : t.postCommentPlaceholder}
              className="w-full resize-none rounded-lg bg-elevated border border-subtle px-3 py-2 text-sm text-white placeholder:text-muted outline-none focus:border-accent"
            />
            {c.draft.trim().length > 0 && (
              <button
                type="button"
                onClick={() => void c.submit()}
                disabled={!c.canSubmit}
                className="self-end px-5 py-1.5 rounded-full bg-accent hover:bg-accent-hover text-page text-sm font-extrabold cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {c.submitting && <Spinner size="2xs" className="border-page border-t-transparent" />}
                {t.postCommentSend}
              </button>
            )}
          </div>
        </div>
      ) : (
        <p className="px-4 py-3 text-xs font-semibold text-muted">{t.postJoinToInteract}</p>
      )}

      {c.loading ? (
        <div className="py-8 flex justify-center">
          <Spinner size="md" />
        </div>
      ) : c.error ? (
        <div className="px-4 py-4">
          <ErrorState message={c.error} onRetry={c.refetch} />
        </div>
      ) : c.comments.length === 0 ? (
        <p className="py-10 text-center text-sm font-semibold text-secondary">
          {isAnswers ? t.postNoAnswers : t.postNoComments}
        </p>
      ) : (
        <ul className="flex flex-col">
          {c.comments.map((comment) => {
            const author = c.profiles[comment.authorId];
            const name = author?.displayName || author?.username || '';
            return (
              <li key={comment.id} className="px-4 py-3 flex items-start gap-3 border-t border-subtle/60">
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.COMMUNITY_MEMBER(communityId, comment.authorId))}
                  className="w-9 h-9 rounded-full overflow-hidden bg-elevated border border-subtle shrink-0 flex items-center justify-center cursor-pointer"
                >
                  {author?.avatarUrl ? (
                    <img src={author.avatarUrl} alt={name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-sm font-bold text-accent">{(name || '?').charAt(0)}</span>
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-accent truncate">{name}</span>
                    <span className="text-[11px] font-semibold text-muted shrink-0">
                      {formatRelativeTime(comment.createdAt, locale)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-white whitespace-pre-wrap break-words">{comment.text}</p>
                </div>
                {c.canDeleteComment(comment) && (
                  <button
                    type="button"
                    onClick={() => c.openDeleteConfirm(comment.id)}
                    className="shrink-0 text-muted hover:text-danger cursor-pointer"
                    aria-label={t.commentDeleteConfirmTitle}
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {c.hasMore && !c.loading && (
        <div className="px-4 py-3 flex justify-center">
          <button
            type="button"
            onClick={() => void c.loadMore()}
            disabled={c.loadingMore}
            className="px-6 py-2 rounded-full border border-accent text-accent text-sm font-bold cursor-pointer hover:bg-accent/10 disabled:opacity-60"
          >
            {c.loadingMore ? <Spinner size="2xs" /> : t.postLoadMore}
          </button>
        </div>
      )}

      <ConfirmModal
        isOpen={c.deleteConfirmId !== null}
        title={t.commentDeleteConfirmTitle}
        description={t.commentDeleteConfirmDesc}
        confirmLabel={t.commentDeleteAction}
        isLoading={c.deleting}
        onConfirm={() => void c.confirmDeleteComment()}
        onClose={c.closeDeleteConfirm}
      />
    </section>
  );
};
