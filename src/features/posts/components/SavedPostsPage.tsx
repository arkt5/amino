import React from 'react';
import { useParams } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useSafeGoBack } from '../../../core/hooks/useSafeGoBack.ts';
import { ROUTES } from '../../../core/routes/routes.ts';
import { useSavedPosts } from '../hooks/useSavedPosts.ts';
import { PostListView } from './PostListView.tsx';
import { ChevronIcon } from './PostIcons.tsx';

/** "My saved posts" for one community — opened from the drawer. Saving is member-only, so isMember is always true here. */
export const SavedPostsPage: React.FC = () => {
  const { id: communityId } = useParams<{ id: string }>();
  const { t, dir } = useLocale();
  const goBack = useSafeGoBack(communityId ? ROUTES.COMMUNITY(communityId) : ROUTES.DISCOVER);
  const saved = useSavedPosts(communityId);

  return (
    <div className="min-h-screen bg-page text-white flex flex-col" dir={dir}>
      <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md px-4 py-3.5 border-b border-subtle flex items-center justify-between">
        <button
          type="button"
          onClick={goBack}
          aria-label={t.goBack}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 text-white/90 hover:text-white transition-colors cursor-pointer"
        >
          <ChevronIcon direction="start" dir={dir} />
        </button>
        <h1 className="text-base font-semibold text-white tracking-wide">{t.savedPostsTitle}</h1>
        <div className="w-9 h-9" />
      </header>

      {communityId && (
        <PostListView
          communityId={communityId}
          feed={saved}
          mode="latest"
          isMember
          emptyTitle={t.savedPostsEmptyTitle}
          emptyDescription={t.savedPostsEmptyDesc}
        />
      )}
    </div>
  );
};
