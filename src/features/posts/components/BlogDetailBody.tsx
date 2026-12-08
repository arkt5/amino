import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { PublicUserProfile } from '../../../core/services/userProfileService.ts';
import { ROUTES } from '../../../core/routes/routes.ts';
import { PostView } from '../types/post.types.ts';
import { PostAuthorRow } from './PostAuthorRow.tsx';
import { BlogRenderer } from './BlogRenderer.tsx';
import { HeartIcon } from './PostIcons.tsx';

interface BlogDetailBodyProps {
  communityId: string;
  view: PostView;
  author?: PublicUserProfile;
  likerIds: string[];
  likerProfiles: Record<string, PublicUserProfile>;
  onToggleLike: () => void;
}

/**
 * Blog detail (design photo_1–photo_4): the cover is a page-wide backdrop (drawn by the
 * parent, behind everything) plus a framed thumbnail, title, likes pill, then
 * "about" (the content), author and likers sections. Sections are translucent when a
 * cover is present so the backdrop shows through.
 */
export const BlogDetailBody: React.FC<BlogDetailBodyProps> = ({
  communityId,
  view,
  author,
  likerIds,
  likerProfiles,
  onToggleLike,
}) => {
  const { t } = useLocale();
  const navigate = useNavigate();
  const { post } = view;
  const hasCover = Boolean(post.coverUrl);
  const sectionWash = hasCover ? 'bg-page/60 backdrop-blur-sm' : 'bg-surface';

  return (
    <>
      <div className="px-6 pt-8 pb-6 flex flex-col items-center gap-4 text-center">
        {post.coverUrl && (
          <div className="w-40 h-40 rounded-2xl overflow-hidden border-2 border-white/80 shadow-2xl bg-elevated">
            <img src={post.coverUrl} alt={post.title} className="w-full h-full object-cover" />
          </div>
        )}
        <h2 className="text-xl font-extrabold text-white break-words drop-shadow-md">{post.title}</h2>
        <button
          type="button"
          onClick={onToggleLike}
          className={`px-5 py-1.5 rounded-full bg-black/40 backdrop-blur-md flex items-center gap-2 text-base font-bold cursor-pointer ${
            view.liked ? 'text-danger' : 'text-white'
          }`}
        >
          {post.likesCount}
          <HeartIcon className="w-6 h-6" filled={view.liked} />
        </button>
      </div>

      <h3 className="px-4 py-3 bg-elevated/70 text-sm font-extrabold text-white">{t.postAboutLabel}</h3>
      <div className={`px-4 py-5 ${sectionWash}`}>
        <BlogRenderer blocks={post.blocks} />
      </div>

      <h3 className="px-4 py-3 bg-elevated/70 text-sm font-extrabold text-white">{t.postAuthorLabel}</h3>
      <div className={`px-4 py-4 ${sectionWash}`}>
        <PostAuthorRow
          author={author}
          createdAt={post.createdAt}
          size="md"
          onOpenAuthor={() => navigate(ROUTES.COMMUNITY_MEMBER(communityId, post.authorId))}
        />
      </div>

      {post.likesCount > 0 && (
        <>
          <h3 className="px-4 py-3 bg-elevated/70 text-sm font-extrabold text-white">
            {t.postLikesTitle} ({post.likesCount})
          </h3>
          <div className={`px-4 py-4 flex items-center gap-3 overflow-x-auto no-scrollbar ${sectionWash}`}>
            {likerIds.map((uid) => {
              const liker = likerProfiles[uid];
              const name = liker?.displayName || liker?.username || '';
              return (
                <button
                  key={uid}
                  type="button"
                  onClick={() => navigate(ROUTES.COMMUNITY_MEMBER(communityId, uid))}
                  className="w-12 h-12 rounded-full overflow-hidden bg-elevated border border-subtle shrink-0 flex items-center justify-center cursor-pointer"
                >
                  {liker?.avatarUrl ? (
                    <img src={liker.avatarUrl} alt={name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-sm font-bold text-accent">{(name || '?').charAt(0)}</span>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </>
  );
};
