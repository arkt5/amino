import React, { useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useSafeGoBack } from '../../../core/hooks/useSafeGoBack.ts';
import { ROUTES } from '../../../core/routes/routes.ts';
import { mediaService, MediaValidationError } from '../../../core/services/mediaService.ts';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { useEditCommunityMember } from '../hooks/useEditCommunityMember.ts';

export const CommunityMemberEditPage: React.FC = () => {
  const { communityId, userId } = useParams<{ communityId: string; userId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const { t, dir } = useLocale();
  const goBack = useSafeGoBack(
    communityId && userId ? ROUTES.COMMUNITY_MEMBER(communityId, userId) : ROUTES.DISCOVER
  );
  const isSelf = Boolean(user?.uid && userId && user.uid === userId);

  const {
    loading,
    loadError,
    refetch,
    nickname,
    setNickname,
    bio,
    setBio,
    avatarUrl,
    setAvatarUrl,
    bannerUrl,
    setBannerUrl,
    isUploadingAvatar,
    setIsUploadingAvatar,
    isUploadingBanner,
    setIsUploadingBanner,
    isSubmitting,
    errorMsg,
    setErrorMsg,
    save,
  } = useEditCommunityMember(communityId, userId, () => {
    if (communityId && userId) navigate(ROUTES.COMMUNITY_MEMBER(communityId, userId), { replace: true });
  });

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingAvatar(true);
      setErrorMsg(null);
      const url = await mediaService.uploadImage(file, 'community_member_avatars');
      setAvatarUrl(url);
    } catch (err: unknown) {
      console.error('Community member avatar upload failed:', err);
      if (err instanceof MediaValidationError) {
        setErrorMsg(t[err.translationKey]);
      } else {
        setErrorMsg(t.avatarUploadError);
      }
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleBannerChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingBanner(true);
      setErrorMsg(null);
      const url = await mediaService.uploadImage(file, 'community_member_banners');
      setBannerUrl(url);
    } catch (err: unknown) {
      console.error('Community member banner upload failed:', err);
      if (err instanceof MediaValidationError) {
        setErrorMsg(t[err.translationKey]);
      } else {
        setErrorMsg(t.avatarUploadError);
      }
    } finally {
      setIsUploadingBanner(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await save();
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

      <h1 className="text-base font-semibold text-white tracking-wide">{t.communityMemberEditTitle}</h1>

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

  if (loadError || !isSelf) {
    return (
      <div className="min-h-screen bg-page text-white flex flex-col select-none" dir={dir}>
        {header}
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-sm">
            <ErrorState message={loadError || t.errorOccurred} onRetry={loadError ? refetch : goBack} />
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
          {/* Avatar */}
          <div className="flex flex-col items-center justify-center py-1">
            <input
              type="file"
              ref={avatarInputRef}
              onChange={handleAvatarChange}
              accept="image/*"
              className="hidden"
            />
            <div className="relative">
              <div
                onClick={() => !isUploadingAvatar && avatarInputRef.current?.click()}
                className="w-20 h-20 rounded-full border-2 border-accent overflow-hidden bg-surface flex items-center justify-center cursor-pointer shadow-md"
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                ) : isUploadingAvatar ? (
                  <Spinner size="md" />
                ) : (
                  <span className="text-2xl font-bold text-accent">{(nickname || '?').charAt(0)}</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => !isUploadingAvatar && avatarInputRef.current?.click()}
                className="absolute -top-0.5 end-0 w-6 h-6 rounded-full bg-accent text-page flex items-center justify-center font-extrabold text-sm shadow-md border-2 border-page cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Nickname */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-white">{t.communityMemberNicknameLabel}</label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={50}
              placeholder={t.communityMemberNicknamePlaceholder}
              className="w-full h-11 px-3.5 rounded-xl bg-surface border border-subtle focus:border-accent text-white text-sm outline-none transition placeholder:text-secondary"
            />
          </div>

          {/* Banner */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-white">{t.communityMemberBannerLabel}</label>
            <input
              type="file"
              ref={bannerInputRef}
              onChange={handleBannerChange}
              accept="image/*"
              className="hidden"
            />
            <div
              onClick={() => !isUploadingBanner && bannerInputRef.current?.click()}
              className="w-full h-20 rounded-xl border border-dashed border-subtle hover:border-accent bg-surface overflow-hidden flex flex-col items-center justify-center cursor-pointer transition relative group shadow-md"
            >
              {bannerUrl ? (
                <>
                  <img src={bannerUrl} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <span className="text-xs font-semibold text-white bg-black/60 px-3 py-1.5 rounded-lg border border-subtle">
                      {t.changeCover}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-1.5 p-3 text-center">
                  {isUploadingBanner ? (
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
                        {t.communityMemberBannerPrompt}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Bio */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-white">{t.memberBioLabel}</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              maxLength={300}
              placeholder={t.communityMemberBioPlaceholder}
              className="w-full p-3 rounded-xl bg-surface border border-subtle focus:border-accent text-white text-sm outline-none transition placeholder:text-secondary resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || isUploadingAvatar || isUploadingBanner}
            className="w-full h-12 mt-3 rounded-xl bg-accent hover:bg-accent-hover active:bg-accent-active text-page font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? <Spinner size="base" className="border-page" /> : <span>{t.save}</span>}
          </button>
        </form>
      </main>
    </div>
  );
};
