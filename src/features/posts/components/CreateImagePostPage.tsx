import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useSafeGoBack } from '../../../core/hooks/useSafeGoBack.ts';
import { ROUTES } from '../../../core/routes/routes.ts';
import { MAX_POST_TITLE_LENGTH } from '../types/post.types.ts';
import { useCreateImagePost } from '../hooks/useCreateImagePost.ts';
import { PostCreateHeader } from './PostCreateHeader.tsx';
import { PostImagePicker } from './PostImagePicker.tsx';

export const CreateImagePostPage: React.FC = () => {
  const { id: communityId } = useParams<{ id: string }>();
  const { t, dir } = useLocale();
  const navigate = useNavigate();
  const goBack = useSafeGoBack(communityId ? ROUTES.COMMUNITY(communityId) : ROUTES.DISCOVER);

  const form = useCreateImagePost(communityId, (post) => {
    if (communityId) navigate(ROUTES.COMMUNITY_POST(communityId, post.id), { replace: true });
  });

  return (
    <div className="min-h-screen bg-page text-white flex flex-col pb-20" dir={dir}>
      <PostCreateHeader
        title={t.postTypeImageTitle}
        onBack={goBack}
        onPublish={() => void form.publish()}
        canPublish={form.canPublish}
        publishing={form.submitting}
      />

      <div className="bg-surface border-b border-subtle px-4">
        <input
          type="text"
          value={form.title}
          onChange={(e) => form.setTitle(e.target.value)}
          maxLength={MAX_POST_TITLE_LENGTH}
          placeholder={t.createPostTitleField}
          className="w-full bg-transparent py-4 text-base text-white placeholder:text-muted outline-none"
        />
      </div>

      <PostImagePicker images={form.images} showEmptyBox />

      {form.errorMsg && <p className="px-4 text-sm font-semibold text-danger">{form.errorMsg}</p>}
    </div>
  );
};
