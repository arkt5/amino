import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useSafeGoBack } from '../../../core/hooks/useSafeGoBack.ts';
import { ROUTES } from '../../../core/routes/routes.ts';
import { MAX_POST_DESCRIPTION_LENGTH, MAX_POST_TITLE_LENGTH } from '../types/post.types.ts';
import { useCreateQuestionPost } from '../hooks/useCreateQuestionPost.ts';
import { PostCreateHeader } from './PostCreateHeader.tsx';
import { PostImagePicker } from './PostImagePicker.tsx';
import { BackgroundColorModal } from './BackgroundColorModal.tsx';
import { QUESTION_BG_SWATCH } from './postBackground.ts';

export const CreateQuestionPostPage: React.FC = () => {
  const { id: communityId } = useParams<{ id: string }>();
  const { t, dir } = useLocale();
  const navigate = useNavigate();
  const goBack = useSafeGoBack(communityId ? ROUTES.COMMUNITY(communityId) : ROUTES.DISCOVER);
  const [bgOpen, setBgOpen] = useState(false);

  const form = useCreateQuestionPost(communityId, (post) => {
    if (communityId) navigate(ROUTES.COMMUNITY_POST(communityId, post.id), { replace: true });
  });

  return (
    <div className="min-h-screen bg-page text-white flex flex-col pb-10" dir={dir}>
      <PostCreateHeader
        title={t.postTypeQuestionTitle}
        onBack={goBack}
        onPublish={() => void form.publish()}
        canPublish={form.canPublish}
        publishing={form.submitting}
      />

      <div className="mt-3 bg-surface border-y border-subtle px-4">
        <input
          type="text"
          value={form.title}
          onChange={(e) => form.setTitle(e.target.value)}
          maxLength={MAX_POST_TITLE_LENGTH}
          placeholder={t.createQuestionTitleField}
          className="w-full bg-transparent py-4 text-base text-white placeholder:text-muted outline-none"
        />
      </div>

      <div className="mt-3 bg-surface border-y border-subtle px-4">
        <textarea
          value={form.description}
          onChange={(e) => form.setDescription(e.target.value)}
          maxLength={MAX_POST_DESCRIPTION_LENGTH}
          rows={6}
          placeholder={t.createQuestionDescPlaceholder}
          className="w-full resize-none bg-transparent py-4 text-base text-white placeholder:text-muted outline-none"
        />
      </div>

      <div className="mt-3">
        <PostImagePicker images={form.images} mode="row" />
      </div>

      <button
        type="button"
        onClick={() => setBgOpen(true)}
        className="mt-3 w-full bg-surface border-y border-subtle px-4 py-4 flex items-center justify-between gap-3 text-start cursor-pointer"
      >
        <span className="flex flex-col">
          <span className="text-sm font-semibold text-white">{t.createPickBackground}</span>
          <span className="text-xs font-semibold text-muted">{t.createOptionalHint}</span>
        </span>
        <span
          className={`w-8 h-8 rounded-md border border-subtle ${
            form.bgColorKey ? QUESTION_BG_SWATCH[form.bgColorKey] : 'bg-elevated'
          }`}
        />
      </button>

      {form.errorMsg && <p className="px-4 pt-3 text-sm font-semibold text-danger">{form.errorMsg}</p>}

      <BackgroundColorModal
        isOpen={bgOpen}
        selected={form.bgColorKey}
        onSelect={(key) => {
          form.setBgColorKey(key);
          setBgOpen(false);
        }}
        onClose={() => setBgOpen(false)}
      />
    </div>
  );
};
