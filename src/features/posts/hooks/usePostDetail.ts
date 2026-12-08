import { useState, useEffect, useCallback, useRef } from 'react';
import { useProfilesMap } from '../../../core/hooks/useProfilesMap.ts';
import { postService } from '../services/postService.ts';
import { usePostViews } from './usePostViews.ts';
import { usePostComments } from './usePostComments.ts';

/**
 * One post's detail: the shared post-views core over a list of one, plus its
 * comments and (for the blog layout) a small sample of who liked it.
 */
export const usePostDetail = (communityId: string | undefined, postId: string | undefined) => {
  const fetchPage = useCallback(
    async (_cursor: null) => {
      if (!communityId || !postId) return { posts: [], nextCursor: null };
      const post = await postService.getPost(communityId, postId);
      return { posts: post ? [post] : [], nextCursor: null };
    },
    [communityId, postId]
  );
  const core = usePostViews<null>(communityId, fetchPage);
  const view = core.views[0];

  const comments = usePostComments(communityId, postId, core.canModerate, (delta) => {
    if (postId) core.adjustCommentsCount(postId, delta);
  });

  // "Who liked" — only fetched once the post itself has loaded, and only for
  // posts that have any likes (the blog layout is the sole consumer).
  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);
  const [likerIds, setLikerIds] = useState<string[]>([]);
  const wantsLikers = view?.post.type === 'blog' && view.post.likesCount > 0;
  useEffect(() => {
    if (!postId || !wantsLikers) {
      setLikerIds([]);
      return;
    }
    let cancelled = false;
    postService
      .getPostLikers(postId)
      .then((ids) => {
        if (!cancelled && isMountedRef.current) setLikerIds(ids);
      })
      .catch((err) => console.error('Failed to load post likers:', err));
    return () => {
      cancelled = true;
    };
    // Re-query only when the post first qualifies, not on every like toggle.
  }, [postId, wantsLikers]);

  const { profiles: likerProfiles } = useProfilesMap(likerIds);

  return { ...core, view, comments, likerIds, likerProfiles };
};
