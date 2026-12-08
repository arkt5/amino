import { useCallback } from 'react';
import { postService } from '../services/postService.ts';
import { FeedMode, PostsCursor } from '../types/post.types.ts';
import { usePostViews } from './usePostViews.ts';

/** The community's feed: 'latest' (newest first) or 'featured' (most liked first). */
export const useCommunityFeed = (communityId: string | undefined, mode: FeedMode) => {
  const fetchPage = useCallback(
    async (cursor: PostsCursor | null) => {
      if (!communityId) return { posts: [], nextCursor: null };
      return postService.getPostsPage(communityId, mode, cursor);
    },
    [communityId, mode]
  );
  return usePostViews<PostsCursor>(communityId, fetchPage);
};
