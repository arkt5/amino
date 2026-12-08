import React, { useRef } from 'react';
import { UserProfileData } from '../types/profile.types.ts';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { useEditProfile } from '../hooks/useEditProfile.ts';

interface EditProfilePageProps {
  profile: UserProfileData;
  onBack: () => void;
  onProfileUpdated: (updated: UserProfileData) => void;
}

export const EditProfilePage: React.FC<EditProfilePageProps> = ({
  profile,
  onBack,
  onProfileUpdated,
}) => {
  const { t, dir } = useLocale();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    username,
    aminoId,
    bio,
    avatarUrl,
    uploadingAvatar,
    uploadAvatar,
    saving,
    editingField,
    setEditingField,
    tempInputValue,
    setTempInputValue,
    idCheckStatus,
    handleOpenFieldEdit,
    handleSaveFieldEdit,
    handleSaveAll,
  } = useEditProfile(profile, onBack, onProfileUpdated);

  const handleAvatarFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    await uploadAvatar(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Full-screen field editing screen
  if (editingField !== null) {
    const isSaveDisabled =
      editingField === 'aminoId' &&
      (idCheckStatus === 'taken' ||
        idCheckStatus === 'invalid' ||
        idCheckStatus === 'short' ||
        idCheckStatus === 'checking');

    return (
      <div className="min-h-screen bg-page text-white flex flex-col select-none" dir={dir}>
        {/* Header */}
        <header className="sticky top-0 z-30 bg-page px-4 py-3.5 border-b border-subtle flex items-center justify-between">
          <button
            type="button"
            onClick={() => setEditingField(null)}
            className="text-sm font-semibold text-secondary hover:text-white transition cursor-pointer"
          >
            {t.cancel}
          </button>
          <h2 className="text-base font-semibold text-white tracking-wide">
            {editingField === 'username'
              ? t.displayNameLabel
              : editingField === 'aminoId'
              ? t.handleLabel
              : t.editBioTitle}
          </h2>
          <button
            type="button"
            onClick={handleSaveFieldEdit}
            disabled={isSaveDisabled}
            className={`px-4 py-1.5 rounded-lg font-semibold text-xs transition shadow-md ${
              isSaveDisabled
                ? 'bg-disabled text-muted cursor-not-allowed border border-subtle'
                : 'bg-accent hover:bg-accent-hover text-page cursor-pointer'
            }`}
          >
            {t.save}
          </button>
        </header>

        {/* Input Body */}
        <main className="max-w-md mx-auto w-full p-4 flex-1 flex flex-col">
          {editingField === 'bio' ? (
            <div className="flex flex-col flex-1">
              <textarea
                value={tempInputValue}
                onChange={(e) => setTempInputValue(e.target.value)}
                placeholder={t.bioPlaceholder}
                rows={10}
                maxLength={300}
                autoFocus
                className="w-full flex-1 min-h-[220px] bg-transparent text-sm text-white placeholder-secondary outline-none resize-none leading-relaxed p-2"
              />
              <div className="py-3 px-2 flex justify-end text-xs text-secondary border-t border-subtle">
                <span>{tempInputValue.length} / 300</span>
              </div>
            </div>
          ) : editingField === 'aminoId' ? (
            <div className="flex flex-col pt-2">
              <div
                className={`flex items-center gap-2 border-b transition pb-2 px-1 ${
                  idCheckStatus === 'taken' || idCheckStatus === 'invalid'
                    ? 'border-red-500'
                    : idCheckStatus === 'available'
                    ? 'border-accent'
                    : 'border-subtle focus-within:border-accent'
                }`}
              >
                <span className="text-secondary font-mono text-base select-none">@</span>
                <input
                  type="text"
                  value={tempInputValue}
                  onChange={(e) => setTempInputValue(e.target.value.replace(/\s+/g, '').toLowerCase())}
                  maxLength={30}
                  autoFocus
                  placeholder="username"
                  className="w-full bg-transparent font-mono text-base text-white placeholder-secondary outline-none"
                  dir="ltr"
                />
                {/* Checking Spinner in input */}
                {idCheckStatus === 'checking' && (
                  <Spinner size="sm" />
                )}
                {/* Available Checkmark in input */}
                {idCheckStatus === 'available' && (
                  <span className="text-accent text-sm font-semibold shrink-0">✓</span>
                )}
                {/* Taken Warning Icon in input */}
                {idCheckStatus === 'taken' && (
                  <span className="text-red-400 text-sm font-semibold shrink-0">✕</span>
                )}
              </div>

              {/* Status Message / Uniqueness Feedback */}
              <div className="mt-3 px-1">
                {idCheckStatus === 'taken' && (
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-semibold animate-fadeIn">
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="15" y1="9" x2="9" y2="15" />
                      <line x1="9" y1="9" x2="15" y2="15" />
                    </svg>
                    <span>{t.handleAlreadyTaken}</span>
                  </div>
                )}

                {idCheckStatus === 'available' && (
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-accent/10 border border-accent/30 text-accent text-xs font-semibold animate-fadeIn">
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>{t.handleAvailable}</span>
                  </div>
                )}

                {idCheckStatus === 'checking' && (
                  <div className="text-xs text-secondary flex items-center gap-2">
                    <Spinner size="2xs" />
                    <span>{t.checkingAvailability}</span>
                  </div>
                )}

                {idCheckStatus === 'short' && (
                  <p className="text-xs text-amber-400/90">{t.handleMinLength}</p>
                )}

                {idCheckStatus === 'invalid' && (
                  <p className="text-xs text-red-400/90">{t.handleInvalid}</p>
                )}

                {idCheckStatus === 'idle' && (
                  <p className="text-xs text-secondary">
                    {t.profileHandleHint}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col pt-2">
              <div className="border-b border-subtle focus-within:border-accent transition pb-2 px-1">
                <input
                  type="text"
                  value={tempInputValue}
                  onChange={(e) => setTempInputValue(e.target.value)}
                  maxLength={50}
                  autoFocus
                  placeholder={t.displayNameLabel}
                  className="w-full bg-transparent text-base text-white placeholder-secondary outline-none"
                />
              </div>
              <div className="flex justify-between items-center text-xs text-secondary mt-3 px-1">
                <span>
                  {t.profileNameVisibleHint}
                </span>
                <span>{tempInputValue.length} / 50</span>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page text-white flex flex-col pb-20 select-none" dir={dir}>
      {/* Hidden Avatar Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleAvatarFileSelected}
        accept="image/*"
        className="hidden"
        disabled={uploadingAvatar || saving}
      />

      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md px-4 py-3.5 border-b border-subtle flex items-center justify-between">
        {/* Back Button */}
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 text-white/90 hover:text-white transition cursor-pointer"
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

        {/* Title */}
        <h1 className="text-base font-semibold text-white tracking-wide">
          {t.myProfile}
        </h1>

        {/* Save Button */}
        <button
          type="button"
          onClick={handleSaveAll}
          disabled={saving}
          className="px-4 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-page font-semibold text-xs transition cursor-pointer shadow-md flex items-center gap-1.5"
        >
          {saving ? (
            <Spinner size="xs" className="border-page" />
          ) : (
            <span>{t.save}</span>
          )}
        </button>
      </header>

      {/* Main Form Body */}
      <main className="max-w-md mx-auto w-full px-4 pt-6 flex flex-col items-center">
        {/* Avatar Section */}
        <div className="flex flex-col items-center mb-6">
          <div
            onClick={() => !uploadingAvatar && fileInputRef.current?.click()}
            className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-subtle via-elevated to-muted shadow-xl cursor-pointer relative overflow-hidden transition-transform hover:scale-105 active:scale-95 group"
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-surface flex items-center justify-center border border-subtle relative">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={username}
                  className={`w-full h-full object-cover ${uploadingAvatar ? 'opacity-40 blur-xs' : ''}`}
                />
              ) : (
                <div className="w-full h-full bg-elevated flex items-center justify-center text-white/70 text-3xl font-semibold">
                  {username.slice(0, 1).toUpperCase()}
                </div>
              )}

              {/* Upload Spinner */}
              {uploadingAvatar && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <Spinner size="md" />
                </div>
              )}

              {/* Hover overlay hint */}
              {!uploadingAvatar && (
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                </div>
              )}
            </div>
          </div>

          {/* Under Avatar Link */}
          <button
            type="button"
            onClick={() => !uploadingAvatar && fileInputRef.current?.click()}
            className="mt-3 text-xs font-semibold text-accent hover:underline cursor-pointer"
          >
            {uploadingAvatar ? t.uploadingImage : t.editAvatarPrompt}
          </button>
        </div>

        {/* Row Items List */}
        <div className="w-full divide-y divide-subtle border border-subtle bg-surface/80 rounded-xl overflow-hidden shadow-lg">
          {/* Row 1: Display Name */}
          <div
            onClick={() => handleOpenFieldEdit('username')}
            className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition cursor-pointer"
          >
            {/* Start Side: Icon + Label */}
            <div className="flex items-center gap-3.5">
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-secondary">
                <svg
                  className="w-5 h-5 stroke-[1.8]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-secondary font-normal">{t.displayNameLabel}</span>
                <span className="text-sm font-semibold text-white tracking-wide">{username || 'User'}</span>
              </div>
            </div>

            {/* End Side: Chevron Indicator */}
            <div className="text-secondary">
              <svg
                className={`w-4 h-4 stroke-[2] ${dir === 'rtl' ? 'rotate-180' : ''}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </div>
          </div>

          {/* Row 2: Amino ID */}
          <div
            onClick={() => handleOpenFieldEdit('aminoId')}
            className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition cursor-pointer"
          >
            {/* Start Side: Icon + Value */}
            <div className="flex items-center gap-3.5">
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-secondary">
                <svg
                  className="w-5 h-5 stroke-[1.8]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-secondary font-normal">{t.handleLabel}</span>
                <span className="text-sm font-mono font-semibold text-white tracking-wide" dir="ltr">
                  @{aminoId}
                </span>
              </div>
            </div>

            {/* End Side: Chevron Indicator */}
            <div className="text-secondary">
              <svg
                className={`w-4 h-4 stroke-[2] ${dir === 'rtl' ? 'rotate-180' : ''}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </div>
          </div>

          {/* Row 3: Bio Section */}
          <div
            onClick={() => handleOpenFieldEdit('bio')}
            className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition cursor-pointer"
          >
            {/* Start Side: Icon + Bio Info */}
            <div className="flex items-start gap-3.5 min-w-0 pr-2">
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-secondary shrink-0 mt-0.5">
                <svg
                  className="w-5 h-5 stroke-[1.8]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                  <line x1="7" y1="7" x2="7.01" y2="7" />
                </svg>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-semibold text-white">{t.editBioTitle}</span>
                <span className="text-xs text-secondary font-normal line-clamp-2 mt-0.5">
                  {bio || t.bioSubtitle}
                </span>
              </div>
            </div>

            {/* End Side: Chevron Indicator */}
            <div className="text-secondary shrink-0">
              <svg
                className={`w-4 h-4 stroke-[2] ${dir === 'rtl' ? 'rotate-180' : ''}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
