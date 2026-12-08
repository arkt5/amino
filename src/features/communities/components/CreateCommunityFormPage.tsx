import React, { useRef } from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { mediaService, MediaValidationError } from '../../../core/services/mediaService.ts';
import { CommunityEntity } from '../../../core/types/community.types.ts';
import { CommunityTemplate } from '../types/communities.types.ts';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { useCreateCommunity } from '../hooks/useCreateCommunity.ts';

interface CreateCommunityFormPageProps {
  template: CommunityTemplate;
  onBack: () => void;
  onSuccess: (community: CommunityEntity) => void;
}

export const CreateCommunityFormPage: React.FC<CreateCommunityFormPageProps> = ({
  template,
  onBack,
  onSuccess,
}) => {
  const { t, dir } = useLocale();

  const {
    name,
    setName,
    rules,
    setRules,
    iconUrl,
    setIconUrl,
    coverUrl,
    setCoverUrl,
    isUploadingIcon,
    setIsUploadingIcon,
    isUploadingCover,
    setIsUploadingCover,
    isSubmitting,
    errorMsg,
    setErrorMsg,
    createCommunity,
  } = useCreateCommunity(template, onSuccess);

  const iconInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const templateName = t[template.nameKey as keyof typeof t] as string;

  const handleIconChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingIcon(true);
      setErrorMsg(null);
      const url = await mediaService.uploadImage(file, 'community_icons');
      setIconUrl(url);
    } catch (err: unknown) {
      console.error('Icon upload failed:', err);
      if (err instanceof MediaValidationError) {
        setErrorMsg(t[err.translationKey]);
      } else {
        setErrorMsg(t.avatarUploadError);
      }
    } finally {
      setIsUploadingIcon(false);
    }
  };

  const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingCover(true);
      setErrorMsg(null);
      const url = await mediaService.uploadImage(file, 'community_covers');
      setCoverUrl(url);
    } catch (err: unknown) {
      console.error('Cover upload failed:', err);
      if (err instanceof MediaValidationError) {
        setErrorMsg(t[err.translationKey]);
      } else {
        setErrorMsg(t.avatarUploadError);
      }
    } finally {
      setIsUploadingCover(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createCommunity();
  };

  return (
    <div className="min-h-screen bg-page text-white flex flex-col pb-16 select-none" dir={dir}>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md px-4 py-3.5 flex items-center gap-3 border-b border-subtle">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 active:scale-95 flex items-center justify-center text-white transition cursor-pointer disabled:opacity-50"
          aria-label={t.goBack}
        >
          <svg
            className={`w-5 h-5 ${dir === 'rtl' ? 'rotate-180' : ''}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <h1 className="text-base sm:text-lg font-semibold text-white tracking-wide">
          {t.createCommunityTitle}
        </h1>
      </header>

      {/* Form Container */}
      <main className="max-w-md mx-auto w-full px-4 pt-5 flex flex-col flex-1">
        {/* Selected Template Badge */}
        <div className="w-full flex items-center justify-between p-3 rounded-xl bg-surface border border-subtle mb-5">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg ${template.bgColor} flex items-center justify-center text-lg shadow-sm`}>
              {template.emoji}
            </div>
            <div>
              <span className="text-[11px] text-secondary font-normal block">
                {t.selectedCategory}
              </span>
              <span className="text-sm font-semibold text-white leading-tight">
                {templateName}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="text-xs text-accent font-semibold hover:underline cursor-pointer"
          >
            {t.cancel}
          </button>
        </div>

        {/* Error Alert Box */}
        {errorMsg && (
          <div className="w-full p-3.5 mb-4 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-normal flex items-center gap-2.5">
            <svg className="w-4 h-4 shrink-0 text-red-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* 1. Community Icon Upload */}
          <div className="flex flex-col items-center justify-center py-2">
            <input
              type="file"
              ref={iconInputRef}
              onChange={handleIconChange}
              accept="image/*"
              className="hidden"
            />

            <div
              onClick={() => !isUploadingIcon && iconInputRef.current?.click()}
              className="w-24 h-24 rounded-xl border border-dashed border-subtle hover:border-accent bg-surface overflow-hidden flex flex-col items-center justify-center cursor-pointer transition relative group shadow-md"
            >
              {iconUrl ? (
                <>
                  <img src={iconUrl} alt="Community Icon" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                      <circle cx="12" cy="13" r="4" />
                    </svg>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-1.5 p-2 text-center">
                  {isUploadingIcon ? (
                    <Spinner size="md" />
                  ) : (
                    <>
                      <div className="w-8 h-8 rounded-full bg-elevated flex items-center justify-center text-accent">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                          <circle cx="12" cy="13" r="4" />
                        </svg>
                      </div>
                      <span className="text-[10px] text-secondary font-normal leading-tight">
                        {t.communityIconLabel}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>

            <span className="text-xs text-secondary mt-2 font-normal">
              {iconUrl ? t.changeAvatar : t.communityIconPrompt}
            </span>
          </div>

          {/* 2. Community Cover Upload (Optional) */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-white">
              {t.communityCoverPrompt}
            </label>
            <input
              type="file"
              ref={coverInputRef}
              onChange={handleCoverChange}
              accept="image/*"
              className="hidden"
            />

            <div
              onClick={() => !isUploadingCover && coverInputRef.current?.click()}
              className="w-full aspect-[16/9] rounded-xl border border-dashed border-subtle hover:border-accent bg-surface overflow-hidden flex flex-col items-center justify-center cursor-pointer transition relative group shadow-md"
            >
              {coverUrl ? (
                <>
                  <img src={coverUrl} alt="Community Cover" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <span className="text-xs font-semibold text-white bg-black/60 px-3 py-1.5 rounded-lg border border-subtle">
                      {t.changeCover}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-1.5 p-3 text-center">
                  {isUploadingCover ? (
                    <Spinner size="md" />
                  ) : (
                    <>
                      <div className="w-8 h-8 rounded-full bg-elevated flex items-center justify-center text-accent">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                          <circle cx="8.5" cy="8.5" r="1.5" />
                          <polyline points="21 15 16 10 5 21" />
                        </svg>
                      </div>
                      <span className="text-[11px] text-secondary font-normal leading-tight">
                        {t.communityCoverPrompt}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 3. Community Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-white">
              {t.communityNameLabel} <span className="text-accent">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={50}
              placeholder={t.communityNamePlaceholder}
              className="w-full h-11 px-3.5 rounded-xl bg-surface border border-subtle focus:border-accent text-white text-sm outline-none transition placeholder:text-secondary"
            />
            <div className="flex justify-end text-[10px] text-secondary">
              {name.length}/50
            </div>
          </div>

          {/* 4. Rules (Optional) */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-white">
              {t.communityRulesLabel}
            </label>
            <textarea
              value={rules}
              onChange={(e) => setRules(e.target.value)}
              rows={2}
              maxLength={300}
              placeholder={t.communityRulesPlaceholder}
              className="w-full p-3 rounded-xl bg-surface border border-subtle focus:border-accent text-white text-sm outline-none transition placeholder:text-secondary resize-none"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting || isUploadingIcon || isUploadingCover}
            className="w-full h-12 mt-3 rounded-xl bg-gradient-to-r from-accent to-badge-blue hover:opacity-95 active:scale-[0.98] text-page font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2 text-white">
                <Spinner size="base" className="border-white" />
                <span>{t.creatingCommunity}</span>
              </div>
            ) : (
              <span>{t.createCommunitySubmitBtn}</span>
            )}
          </button>
        </form>
      </main>
    </div>
  );
};
