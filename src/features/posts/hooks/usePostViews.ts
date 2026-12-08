import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useProfilesMap } from '../../../core/hooks/useProfilesMap.ts';
import { useCommunityPermissions } from '../../../core/hooks/useCommunityPermissions.ts';
import { postService } from '../services/postService.ts';
import { PostEntity, PostView } from '../types/post.types.ts';

export interface PostsPage<C> {
  posts: PostEntity[];
  nextCursor: C | null;
}

/**
 * Shared core behind every list/detail of posts (community feed, saved posts,
 * a single post's detail — a one-post page is just a list of one): loads pages
 * through `fetchPage`, hydrates each page with the current user's own
 * like/save/vote state (batched marker reads, see postService.getMyPostStates),
 * resolves authors through the shared useProfilesMap, and owns the interactions
 * (like, save, vote, delete) with optimistic updates that roll back on failure.
 * `fetchPage` MUST be memoised by the caller — a new identity refetches from scratch.
 */
export const usePostViews = <C,>(
  communityId: string | undefined,
  fetchPage: (cursor: C | null) => Promise<PostsPage<C>>
) => {
  const { user } = useAuthContext();
  const { showToastKey } = useToast();
  const { t } = useLocale();
  const { permissions } = useCommunityPermissions(communityId);

  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [views, setViews] = useState<PostView[]>([]);
  const [cursor, setCursor] = useState<C | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // A superseded request (fetchPage identity changed mid-flight) must not write state.
  const requestSeqRef = useRef(0);
  const busyRef = useRef<Set<string>>(new Set());

  const hydrate = useCallback(
    async (posts: PostEntity[]): Promise<PostView[]> => {
      if (!communityId || !user?.uid || posts.length === 0) {
        return posts.map((post) => ({ post, liked: false, saved: false }));
      }
      const states = await postService.getMyPostStates(
        communityId,
        user.uid,
        posts.map((p) => p.id),
        posts.filter((p) => p.type === 'poll').map((p) => p.id)
      );
      return posts.map((post) => ({
        post,
        liked: states.likedIds.has(post.id),
        saved: states.savedIds.has(post.id),
        myVoteOptionId: states.votes.get(post.id),
      }));
    },
    [communityId, user?.uid]
  );

  const loadFirst = useCallback(async () => {
    const seq = ++requestSeqRef.current;
    setLoading(true);
    setError(null);
    try {
      const page = await fetchPage(null);
      const hydrated = await hydrate(page.posts);
      if (!isMountedRef.current || seq !== requestSeqRef.current) return;
      setViews(hydrated);
      setCursor(page.nextCursor);
      setHasMore(page.nextCursor !== null);
    } catch (err) {
      console.error('Failed to load posts:', err);
      if (isMountedRef.current && seq === requestSeqRef.current) setError(t.errorOccurred);
    } finally {
      if (isMountedRef.current && seq === requestSeqRef.current) setLoading(false);
    }
  }, [fetchPage, hydrate, t.errorOccurred]);

  useEffect(() => {
    void loadFirst();
  }, [loadFirst]);

  const loadMore = useCallback(async () => {
    if (loadingMore || loading || !hasMore || cursor === null) return;
    const seq = requestSeqRef.current;
    setLoadingMore(true);
    try {
      const page = await fetchPage(cursor);
      const hydrated = await hydrate(page.posts);
      if (!isMountedRef.current || seq !== requestSeqRef.current) return;
      setViews((prev) => {
        const seen = new Set(prev.map((v) => v.post.id));
        return [...prev, ...hydrated.filter((v) => !seen.has(v.post.id))];
      });
      setCursor(page.nextCursor);
      setHasMore(page.nextCursor !== null);
    } catch (err) {
      console.error('Failed to load more posts:', err);
      if (isMountedRef.current) showToastKey('errorOccurred', 'error');
    } finally {
      if (isMountedRef.current) setLoadingMore(false);
    }
  }, [loadingMore, loading, hasMore, cursor, fetchPage, hydrate, showToastKey]);

  const patchView = useCallback((postId: string, patch: (v: PostView) => PostView) => {
    setViews((prev) => prev.map((v) => (v.post.id === postId ? patch(v) : v)));
  }, []);

  const toggleLike = useCallback(
    async (postId: string) => {
      const view = views.find((v) => v.post.id === postId);
      if (!communityId || !user?.uid || !view) return;
      const key = `like:${postId}`;
      if (busyRef.current.has(key)) return;
      busyRef.current.add(key);

      const wasLiked = view.liked;
      const delta = wasLiked ? -1 : 1;
      patchView(postId, (v) => ({
        ...v,
        liked: !wasLiked,
        post: { ...v.post, likesCount: Math.max(0, v.post.likesCount + delta) },
      }));
      try {
        if (wasLiked) await postService.unlikePost(communityId, postId, user.uid);
        else await postService.likePost(communityId, postId, user.uid);
      } catch (err) {
        console.error('Failed to toggle like:', err);
        if (isMountedRef.current) {
          patchView(postId, (v) => ({
            ...v,
            liked: wasLiked,
            post: { ...v.post, likesCount: Math.max(0, v.post.likesCount - delta) },
          }));
          showToastKey('postLikeError', 'error');
        }
      } finally {
        busyRef.current.delete(key);
      }
    },
    [views, communityId, user?.uid, patchView, showToastKey]
  );

  const toggleSave = useCallback(
    async (postId: string) => {
      const view = views.find((v) => v.post.id === postId);
      if (!communityId || !user?.uid || !view) return;
      const key = `save:${postId}`;
      if (busyRef.current.has(key)) return;
      busyRef.current.add(key);

      const wasSaved = view.saved;
      patchView(postId, (v) => ({ ...v, saved: !wasSaved }));
      try {
        if (wasSaved) await postService.unsavePost(communityId, postId, user.uid);
        else await postService.savePost(communityId, postId, user.uid);
        if (isMountedRef.current) showToastKey(wasSaved ? 'postUnsavedSuccess' : 'postSavedSuccess', 'success');
      } catch (err) {
        console.error('Failed to toggle save:', err);
        if (isMountedRef.current) {
          patchView(postId, (v) => ({ ...v, saved: wasSaved }));
          showToastKey('postSaveError', 'error');
        }
      } finally {
        busyRef.current.delete(key);
      }
    },
    [views, communityId, user?.uid, patchView, showToastKey]
  );

  const vote = useCallback(
    async (postId: string, optionId: string) => {
      const view = views.find((v) => v.post.id === postId);
      if (!communityId || !user?.uid || !view || view.myVoteOptionId) return;
      if (view.post.endsAt !== undefined && view.post.endsAt <= Date.now()) return;
      const key = `vote:${postId}`;
      if (busyRef.current.has(key)) return;
      busyRef.current.add(key);

      patchView(postId, (v) => ({
        ...v,
        myVoteOptionId: optionId,
        post: {
          ...v.post,
          votesTotal: v.post.votesTotal + 1,
          optionVotes: { ...v.post.optionVotes, [optionId]: (v.post.optionVotes[optionId] ?? 0) + 1 },
        },
      }));
      try {
        await postService.votePoll(communityId, postId, user.uid, optionId);
      } catch (err) {
        console.error('Failed to vote:', err);
        if (isMountedRef.current) {
          patchView(postId, (v) => ({
            ...v,
            myVoteOptionId: undefined,
            post: {
              ...v.post,
              votesTotal: Math.max(0, v.post.votesTotal - 1),
              optionVotes: {
                ...v.post.optionVotes,
                [optionId]: Math.max(0, (v.post.optionVotes[optionId] ?? 1) - 1),
              },
            },
          }));
          showToastKey('pollVoteError', 'error');
        }
      } finally {
        busyRef.current.delete(key);
      }
    },
    [views, communityId, user?.uid, patchView, showToastKey]
  );

  // Delete: author or leader (rules enforce it too). Confirmation state lives here.
  const [deleteConfirmPostId, setDeleteConfirmPostId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const canDelete = useCallback(
    (post: PostEntity) => Boolean(user?.uid) && (post.authorId === user?.uid || permissions.canDeleteContent),
    [user?.uid, permissions.canDeleteContent]
  );

  const openDeleteConfirm = useCallback((postId: string) => setDeleteConfirmPostId(postId), []);
  const closeDeleteConfirm = useCallback(() => {
    if (!deleting) setDeleteConfirmPostId(null);
  }, [deleting]);

  /** Resolves true when the post was deleted (a detail page navigates away on true). */
  const confirmDelete = useCallback(async (): Promise<boolean> => {
    if (!communityId || !deleteConfirmPostId || deleting) return false;
    const postId = deleteConfirmPostId;
    setDeleting(true);
    try {
      await postService.deletePost(communityId, postId);
      if (isMountedRef.current) {
        setViews((prev) => prev.filter((v) => v.post.id !== postId));
        showToastKey('postDeleteSuccess', 'success');
      }
      return true;
    } catch (err) {
      console.error('Failed to delete post:', err);
      if (isMountedRef.current) showToastKey('postDeleteError', 'error');
      return false;
    } finally {
      if (isMountedRef.current) {
        setDeleting(false);
        setDeleteConfirmPostId(null);
      }
    }
  }, [communityId, deleteConfirmPostId, deleting, showToastKey]);

  /** Keeps a post's shown comment count in step with comment adds/deletes made elsewhere. */
  const adjustCommentsCount = useCallback(
    (postId: string, delta: number) => {
      patchView(postId, (v) => ({
        ...v,
        post: { ...v.post, commentsCount: Math.max(0, v.post.commentsCount + delta) },
      }));
    },
    [patchView]
  );

  const authorIds = useMemo(() => views.map((v) => v.post.authorId), [views]);
  const { profiles } = useProfilesMap(authorIds);

  return {
    views,
    profiles,
    loading,
    loadingMore,
    hasMore,
    error,
    refetch: loadFirst,
    loadMore,
    currentUserId: user?.uid,
    canModerate: permissions.canDeleteContent,
    adjustCommentsCount,
    toggleLike,
    toggleSave,
    vote,
    canDelete,
    deleteConfirmPostId,
    deleting,
    openDeleteConfirm,
    closeDeleteConfirm,
    confirmDelete,
  };
};
