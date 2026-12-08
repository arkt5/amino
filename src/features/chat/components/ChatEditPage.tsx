import React, { useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useSafeGoBack } from '../../../core/hooks/useSafeGoBack.ts';
import { ROUTES } from '../../../core/routes/routes.ts';
import { mediaService, MediaValidationError } from '../../../core/services/mediaService.ts';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { useChatEdit } from '../hooks/useChatEdit.ts';

export const ChatEditPage: React.FC = () => {
  const { communityId, chatId } = useParams<{ communityId: string; chatId: string }>();
  const navigate = useNavigate();
  const { t, dir } = useLocale();
  const goBack = useSafeGoBack(
    communityId && chatId ? ROUTES.COMMUNITY_CHAT_INFO(communityId, chatId) : ROUTES.DISCOVER
  );

  const {
    chat,
    loading,
    loadError,
    refetch,
    isHost,
    name,
    setName,
    bio,
    setBio,
    iconUrl,
    setIconUrl,
    isUploadingIcon,
    setIsUploadingIcon,
    coverUrl,
    setCoverUrl,
    isUploadingCover,
    setIsUploadingCover,
    isSubmitting,
    errorMsg,
    setErrorMsg,
    saveChat,
  } = useChatEdit(communityId, chatId, () => {
    if (communityId && chatId) {
      navigate(ROUTES.COMMUNITY_CHAT_INFO(communityId, chatId), { replace: true });
    }
  });

  const iconInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const handleIconChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingIcon(true);
      setErrorMsg(null);
      const url = await mediaService.uploadImage(file, 'chat_icons');
      setIconUrl(url);
    } catch (err: unknown) {
      console.error('Chat icon upload failed:', err);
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
      const url = await mediaService.uploadImage(file, 'chat_covers');
      setCoverUrl(url);
    } catch (err: unknown) {
      console.error('Chat cover upload failed:', err);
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
    await saveChat();
  };

  const header = (
    <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md px-4 py-3.5 border-b border-subtle flex items-center justify-between">
      <button
        type="button"
        onClick={goBack}
        disabled={isSubmitting}
        className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 text-white/90 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
        aria-label={t.goBack}
      >
        <svg
          className={`w-6 h-6 stroke-[2.2] ${dir === 'rtl' ? '' : 'rotate-180'}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>

      <h1 className="text-base font-semibold text-white tracking-wide">{t.chatEditTitle}</h1>

      <div className="w-9 h-9" />
    </header>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-page text-white flex flex-col select-none" dir={dir}>
        {header}
        <div className="flex-1 flex items-center justify-center py-16">
          <Spinner size="lg" />
        </div>
      </div>
    );
  }

  if (loadError || !chat || !isHost || chat.type === 'private') {
    // A real load failure can be retried by refetching; "not the host" and
    // "this is a private chat" (no design for editing a 1-on-1 DM's name/bio
    // — see CLAUDE.md's "قرارات معمارية مقصودة" #9) can't be fixed by
    // retrying the same load, so those cases just go back. The route itself
    // has no type guard, so a direct/bookmarked URL could still reach here.
    const isAuthorizationFailure = !loadError && chat && (!isHost || chat.type === 'private');
    return (
      <div className="min-h-screen bg-page text-white flex flex-col select-none" dir={dir}>
        {header}
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-sm">
            <ErrorState
              message={loadError || t.chatRoomLoadError}
              onRetry={isAuthorizationFailure ? goBack : refetch}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page text-white flex flex-col pb-16 select-none" dir={dir}>
      {header}

      <main className="max-w-md mx-auto w-full px-4 pt-5 flex flex-col flex-1">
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
          <div className="flex flex-col items-center justify-center py-1">
            <label className="text-xs font-semibold text-white self-start mb-1.5">{t.chatIconLabel}</label>
            <input
              type="file"
              ref={iconInputRef}
              onChange={handleIconChange}
              accept="image/*"
              className="hidden"
            />
            <div
              onClick={() => !isUploadingIcon && iconInputRef.current?.click()}
              className="w-20 h-20 rounded-xl border border-dashed border-subtle hover:border-accent bg-surface overflow-hidden flex flex-col items-center justify-center cursor-pointer transition relative group shadow-md"
            >
              {iconUrl ? (
                <>
                  <img src={iconUrl} alt={t.chatIconLabel} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                      <circle cx="12" cy="13" r="4" />
                    </svg>
                  </div>
                </>
              ) : isUploadingIcon ? (
                <Spinner size="md" />
              ) : (
                <svg className="w-6 h-6 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="9" />
                  <line x1="12" y1="8" x2="12" y2="16" />
                  <line x1="8" y1="12" x2="16" y2="12" />
                </svg>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-white">{t.chatCoverLabel}</label>
            <input
              type="file"
              ref={coverInputRef}
              onChange={handleCoverChange}
              accept="image/*"
              className="hidden"
            />
            <div
              onClick={() => !isUploadingCover && coverInputRef.current?.click()}
              className="h-28 w-full rounded-xl border border-dashed border-subtle hover:border-accent bg-surface overflow-hidden flex flex-col items-center justify-center cursor-pointer transition relative group shadow-md"
            >
              {coverUrl ? (
                <>
                  <img src={coverUrl} alt={t.chatCoverLabel} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                      <circle cx="12" cy="13" r="4" />
                    </svg>
                  </div>
                </>
              ) : isUploadingCover ? (
                <Spinner size="md" />
              ) : (
                <svg className="w-6 h-6 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="9" />
                  <line x1="12" y1="8" x2="12" y2="16" />
                  <line x1="8" y1="12" x2="16" y2="12" />
                </svg>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-white">
              {t.chatNameLabel} <span className="text-accent">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={50}
              placeholder={t.chatNamePlaceholder}
              className="w-full h-11 px-3.5 rounded-xl bg-surface border border-subtle focus:border-accent text-white text-sm outline-none transition placeholder:text-secondary"
            />
            <div className="flex justify-end text-[10px] text-secondary">{name.length}/50</div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-white">{t.chatBioLabel}</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={2}
              maxLength={300}
              placeholder={t.chatBioPlaceholder}
              className="w-full p-3 rounded-xl bg-surface border border-subtle focus:border-accent text-white text-sm outline-none transition placeholder:text-secondary resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || isUploadingIcon || isUploadingCover}
            className="w-full h-12 mt-3 rounded-xl bg-accent hover:bg-accent-hover active:bg-accent-active text-page font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2 text-page">
                <Spinner size="base" className="border-page" />
                <span>{t.savingChat}</span>
              </div>
            ) : (
              <span>{t.chatEditSubmitBtn}</span>
            )}
          </button>
        </form>
      </main>
    </div>
  );
};
