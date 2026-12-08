import { useCallback } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { postService } from '../services/postService.ts';
import { usePostViews } from './usePostViews.ts';

/** The current user's saved posts in one community, newest save first. */
export const useSavedPosts = (communityId: string | undefined) => {
  const { user } = useAuthContext();
  const uid = user?.uid;
  const fetchPage = useCallback(
    async (cursor: number | null) => {
      if (!communityId || !uid) return { posts: [], nextCursor: null };
      return postService.getSavedPostsPage(communityId, uid, cursor);
    },
    [communityId, uid]
  );
  return usePostViews<number>(communityId, fetchPage);
};
