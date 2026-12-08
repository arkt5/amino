import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useProfilesMap } from '../../../core/hooks/useProfilesMap.ts';
import { postService } from '../services/postService.ts';
import { CommentEntity, MAX_COMMENT_LENGTH } from '../types/post.types.ts';

/**
 * Flat comments (no replies) for one post, newest first, cursor-paginated —
 * one-time fetches, no listener. `onCountChange` lets the owner of the post view
 * keep the shown comment count in step. `canModerate` (leader) comes from the
 * caller's already-loaded permissions so this hook adds no extra read.
 */
export const usePostComments = (
  communityId: string | undefined,
  postId: string | undefined,
  canModerate: boolean,
  onCountChange: (delta: number) => void
) => {
  const { user } = useAuthContext();
  const { showToastKey } = useToast();
  const { t } = useLocale();

  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [comments, setComments] = useState<CommentEntity[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [draft, setDraft] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const seqRef = useRef(0);

  const load = useCallback(async () => {
    if (!communityId || !postId) return;
    const seq = ++seqRef.current;
    setLoading(true);
    setError(null);
    try {
      const page = await postService.getCommentsPage(communityId, postId, null);
      if (!isMountedRef.current || seq !== seqRef.current) return;
      setComments(page.comments);
      setCursor(page.nextCursor);
      setHasMore(page.nextCursor !== null);
    } catch (err) {
      console.error('Failed to load comments:', err);
      if (isMountedRef.current && seq === seqRef.current) setError(t.errorOccurred);
    } finally {
      if (isMountedRef.current && seq === seqRef.current) setLoading(false);
    }
  }, [communityId, postId, t.errorOccurred]);

  useEffect(() => {
    void load();
  }, [load]);

  const loadMore = useCallback(async () => {
    if (!communityId || !postId || loadingMore || !hasMore || cursor === null) return;
    setLoadingMore(true);
    try {
      const page = await postService.getCommentsPage(communityId, postId, cursor);
      if (!isMountedRef.current) return;
      setComments((prev) => {
        const seen = new Set(prev.map((c) => c.id));
        return [...prev, ...page.comments.filter((c) => !seen.has(c.id))];
      });
      setCursor(page.nextCursor);
      setHasMore(page.nextCursor !== null);
    } catch (err) {
      console.error('Failed to load more comments:', err);
      if (isMountedRef.current) showToastKey('errorOccurred', 'error');
    } finally {
      if (isMountedRef.current) setLoadingMore(false);
    }
  }, [communityId, postId, loadingMore, hasMore, cursor, showToastKey]);

  const trimmed = draft.trim();
  const canSubmit = Boolean(user?.uid) && trimmed.length > 0 && trimmed.length <= MAX_COMMENT_LENGTH && !submitting;

  const submit = useCallback(async () => {
    if (!communityId || !postId || !user?.uid || !canSubmit) return;
    setSubmitting(true);
    try {
      const created = await postService.addComment(communityId, postId, user.uid, trimmed);
      if (!isMountedRef.current) return;
      setComments((prev) => [created, ...prev]);
      setDraft('');
      onCountChange(1);
      showToastKey('postCommentAdded', 'success');
    } catch (err) {
      console.error('Failed to add comment:', err);
      if (isMountedRef.current) showToastKey('postCommentError', 'error');
    } finally {
      if (isMountedRef.current) setSubmitting(false);
    }
  }, [communityId, postId, user?.uid, canSubmit, trimmed, onCountChange, showToastKey]);

  const canDeleteComment = useCallback(
    (comment: CommentEntity) => Boolean(user?.uid) && (comment.authorId === user?.uid || canModerate),
    [user?.uid, canModerate]
  );

  const confirmDeleteComment = useCallback(async () => {
    if (!communityId || !postId || !deleteConfirmId || deleting) return;
    const commentId = deleteConfirmId;
    setDeleting(true);
    try {
      await postService.deleteComment(communityId, postId, commentId);
      if (isMountedRef.current) {
        setComments((prev) => prev.filter((c) => c.id !== commentId));
        onCountChange(-1);
        showToastKey('commentDeleteSuccess', 'success');
      }
    } catch (err) {
      console.error('Failed to delete comment:', err);
      if (isMountedRef.current) showToastKey('commentDeleteError', 'error');
    } finally {
      if (isMountedRef.current) {
        setDeleting(false);
        setDeleteConfirmId(null);
      }
    }
  }, [communityId, postId, deleteConfirmId, deleting, onCountChange, showToastKey]);

  const authorIds = useMemo(() => comments.map((c) => c.authorId), [comments]);
  const { profiles } = useProfilesMap(authorIds);

  return {
    comments,
    profiles,
    loading,
    loadingMore,
    hasMore,
    error,
    refetch: load,
    loadMore,
    draft,
    setDraft,
    canSubmit,
    submitting,
    submit,
    canDeleteComment,
    deleteConfirmId,
    deleting,
    openDeleteConfirm: (id: string) => setDeleteConfirmId(id),
    closeDeleteConfirm: () => {
      if (!deleting) setDeleteConfirmId(null);
    },
    confirmDeleteComment,
  };
};
