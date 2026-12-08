import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { useSafeGoBack } from '../../../core/hooks/useSafeGoBack.ts';
import { ROUTES } from '../../../core/routes/routes.ts';
import { MAX_POLL_OPTION_LENGTH, MAX_POST_DESCRIPTION_LENGTH, MAX_POST_TITLE_LENGTH } from '../types/post.types.ts';
import { useCreatePollPost } from '../hooks/useCreatePollPost.ts';
import { PostCreateHeader } from './PostCreateHeader.tsx';
import { PollDurationModal } from './PollDurationModal.tsx';
import { formatDays } from './postFormat.ts';
import { ImageIcon, PlusIcon, CloseIcon } from './PostIcons.tsx';

export const CreatePollPostPage: React.FC = () => {
  const { id: communityId } = useParams<{ id: string }>();
  const { t, dir, locale } = useLocale();
  const navigate = useNavigate();
  const goBack = useSafeGoBack(communityId ? ROUTES.COMMUNITY(communityId) : ROUTES.DISCOVER);
  const [durationOpen, setDurationOpen] = useState(false);

  const form = useCreatePollPost(communityId, (post) => {
    if (communityId) navigate(ROUTES.COMMUNITY_POST(communityId, post.id), { replace: true });
  });

  return (
    <div className="min-h-screen bg-page text-white flex flex-col pb-10" dir={dir}>
      <PostCreateHeader
        title={t.postTypePollTitle}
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
          placeholder={t.createPollTitleField}
          className="w-full bg-transparent py-4 text-base text-white placeholder:text-muted outline-none"
        />
      </div>

      <div className="mt-3 bg-surface border-y border-subtle px-4">
        <textarea
          value={form.description}
          onChange={(e) => form.setDescription(e.target.value)}
          maxLength={MAX_POST_DESCRIPTION_LENGTH}
          rows={5}
          placeholder={t.createPollDescPlaceholder}
          className="w-full resize-none bg-transparent py-4 text-base text-white placeholder:text-muted outline-none"
        />
      </div>

      <h2 className="mt-3 px-4 py-3 bg-elevated/60 text-sm font-extrabold text-white">{t.createPollOptionsHeader}</h2>

      <ul className="flex flex-col bg-surface">
        {form.options.map((option, index) => (
          <li key={option.id} className="flex items-center gap-3 px-4 py-2 border-b border-subtle">
            <input
              type="text"
              value={option.text}
              onChange={(e) => form.setOptionText(option.id, e.target.value)}
              maxLength={MAX_POLL_OPTION_LENGTH}
              placeholder={`${t.createPollOptionLabel} ${index + 1}`}
              className="flex-1 min-w-0 bg-transparent py-3 text-base text-white placeholder:text-muted outline-none"
            />

            <label className="relative w-10 h-10 shrink-0 rounded-md border border-subtle bg-elevated flex items-center justify-center text-secondary cursor-pointer overflow-hidden hover:border-accent">
              <input
                type="file"
                accept="image/*"
                aria-label={t.createPollOptionImageAria}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) void form.setOptionImage(option.id, file);
                }}
              />
              {option.uploading ? (
                <Spinner size="sm" />
              ) : option.imageUrl ? (
                <img src={option.imageUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <ImageIcon className="w-5 h-5" />
              )}
            </label>

            {option.imageUrl && (
              <button
                type="button"
                onClick={() => form.clearOptionImage(option.id)}
                aria-label={t.createPollRemoveOptionAria}
                className="shrink-0 text-muted hover:text-white cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            )}

            {form.canRemoveOption && (
              <button
                type="button"
                onClick={() => form.removeOption(option.id)}
                aria-label={t.createPollRemoveOptionAria}
                className="shrink-0 text-muted hover:text-danger cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            )}
          </li>
        ))}
      </ul>

      {form.canAddOption && (
        <div className="p-4">
          <button
            type="button"
            onClick={form.addOption}
            className="w-full py-3 rounded-lg border-2 border-dashed border-accent/60 text-accent text-sm font-bold flex items-center justify-center gap-2 cursor-pointer hover:bg-accent/10 transition-colors"
          >
            <PlusIcon className="w-4 h-4" />
            {t.createPollAddOption}
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setDurationOpen(true)}
        className="mt-1 w-full bg-surface border-y border-subtle px-4 py-4 flex items-center justify-between gap-3 cursor-pointer"
      >
        <span className="text-sm font-semibold text-white">{t.createPollDurationRow}</span>
        <span className="text-sm font-bold text-secondary">{formatDays(form.durationDays, locale)}</span>
      </button>

      {form.errorMsg && <p className="px-4 pt-3 text-sm font-semibold text-danger">{form.errorMsg}</p>}

      <PollDurationModal
        isOpen={durationOpen}
        selected={form.durationDays}
        onSelect={(days) => {
          form.setDurationDays(days);
          setDurationOpen(false);
        }}
        onClose={() => setDurationOpen(false)}
      />
    </div>
  );
};
