import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useCommunityFeed } from '../hooks/useCommunityFeed.ts';
import { FeedMode } from '../types/post.types.ts';
import { PostListView } from './PostListView.tsx';

interface PostFeedProps {
  communityId: string;
  mode: FeedMode;
  /** Only members can like/comment/vote; visitors can browse. */
  isMember: boolean;
}

/** The community's feed tabs ("latest news" / "featured"). */
export const PostFeed: React.FC<PostFeedProps> = ({ communityId, mode, isMember }) => {
  const { t } = useLocale();
  const feed = useCommunityFeed(communityId, mode);
  return (
    <div className="-mx-4 -my-6">
      <PostListView
        communityId={communityId}
        feed={feed}
        mode={mode}
        isMember={isMember}
        emptyTitle={t.postsEmptyTitle}
        emptyDescription={t.postsEmptyDesc}
      />
    </div>
  );
};
