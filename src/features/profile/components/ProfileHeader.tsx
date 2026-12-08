import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../core/routes/routes.ts';
import { UserProfileData } from '../types/profile.types.ts';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { getLevelProgress } from '../../../core/services/xpService.ts';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { useFollowStatus } from '../hooks/useFollowStatus.ts';

interface ProfileHeaderProps {
  profile: UserProfileData;
  isOwnProfile?: boolean;
  uploadingAvatar?: boolean;
  onAvatarSelected?: (file: File) => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  profile,
  isOwnProfile = true,
  uploadingAvatar = false,
  onAvatarSelected,
}) => {
  const { t, dir } = useLocale();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { isFollowing, followLoading, toggleFollow } = useFollowStatus(profile.id, isOwnProfile);

  const handleToggleFollow = async () => {
    await toggleFollow();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onAvatarSelected) {
      onAvatarSelected(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const levelProgress = getLevelProgress(profile.xp || 0);

  return (
    <div className="w-full flex flex-col items-center pt-2 pb-4 select-none">
      {/* Hidden file input for Avatar selection if own profile */}
      {isOwnProfile && (
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
          disabled={uploadingAvatar}
        />
      )}

      {/* Avatar Container with interactive camera badge */}
      <div className="relative mb-3 group">
        <div
          onClick={() => isOwnProfile && !uploadingAvatar && fileInputRef.current?.click()}
          className={`w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-[#3b4363] via-[#22283d] to-[#515c8a] shadow-xl relative overflow-hidden transition-transform duration-150 ${
            isOwnProfile ? 'cursor-pointer hover:scale-105 active:scale-95' : ''
          }`}
          title={isOwnProfile ? t.changeAvatar : undefined}
        >
          <div className="w-full h-full rounded-full overflow-hidden bg-surface flex items-center justify-center border border-subtle relative">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.username}
                className={`w-full h-full object-cover ${uploadingAvatar ? 'opacity-40 blur-xs' : ''}`}
              />
            ) : (
              <div className="w-full h-full bg-elevated flex items-center justify-center text-secondary text-3xl font-semibold">
                {profile.username?.slice(0, 1).toUpperCase() || 'U'}
              </div>
            )}

            {/* Uploading Spinner Overlay */}
            {uploadingAvatar && (
              <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center">
                <Spinner size="md" />
              </div>
            )}

            {/* Hover overlay hint if own profile */}
            {isOwnProfile && !uploadingAvatar && (
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-white drop-shadow-md"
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

        {/* Small Camera Badge on bottom right of avatar if own profile */}
        {isOwnProfile && (
          <button
            type="button"
            onClick={() => !uploadingAvatar && fileInputRef.current?.click()}
            disabled={uploadingAvatar}
            className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-accent text-page flex items-center justify-center shadow-lg border-2 border-page hover:bg-accent-hover transition cursor-pointer"
            title={t.changeAvatar}
          >
            <svg
              className="w-3.5 h-3.5"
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
          </button>
        )}
      </div>

      {/* User Display Name */}
      <h2 className="text-xl font-semibold text-white tracking-wide mb-1">
        {profile.username}
      </h2>

      {/* Amino ID Handle */}
      <span className="text-xs text-secondary font-normal mb-3" dir="ltr">
        {profile.aminoId ? `@${profile.aminoId}` : `@${profile.id.slice(0, 8)}`}
      </span>

      {/* Level Badge Acting as a Progress Bar */}
      <div
        className="mb-3 relative w-24 h-6 rounded-full bg-surface border border-subtle overflow-hidden shadow-inner flex items-center justify-center select-none"
        title={`LV ${levelProgress.level} - ${levelProgress.progressPercent}% (${levelProgress.currentXp} XP)`}
      >
        {/* Fill layer based on progress percentage */}
        <div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#0094d8] to-[#00f0d4] transition-all duration-500 ease-out"
          style={{ width: `${levelProgress.progressPercent}%` }}
        />

        {/* Text centered over the badge */}
        <div className="relative z-10 flex items-center gap-1 text-[11px] font-extrabold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] tracking-wider">
          <span>LV</span>
          <span>{levelProgress.level}</span>
        </div>
      </div>

      {/* Follow Button when viewing another user */}
      {!isOwnProfile && (
        <div className="mb-4">
          <button
            type="button"
            onClick={handleToggleFollow}
            disabled={followLoading}
            className={`px-6 py-2 rounded-full font-semibold text-xs shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 ${
              isFollowing
                ? 'bg-elevated border border-subtle text-accent hover:bg-subtle'
                : 'bg-gradient-to-r from-[#00f0d4] to-[#009bf9] text-[#070918] hover:opacity-90'
            }`}
          >
            {followLoading ? (
              <Spinner size="sm" className="border-current" />
            ) : isFollowing ? (
              <>
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>{t.followingUserBtn}</span>
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                <span>{t.followUserBtn}</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Stats Counter Box (Dual-box container matching design) */}
      <div className="w-full max-w-xs px-2 mt-1">
        <div
          className={`w-full bg-surface border border-subtle rounded-xl flex items-center overflow-hidden shadow-md text-center ${
            dir === 'rtl' ? 'flex-row' : 'flex-row-reverse'
          }`}
        >
          {/* Followers Box (متابعين) */}
          <div
            onClick={() => profile.id && navigate(ROUTES.PROFILE_FOLLOWERS(profile.id))}
            className="flex-1 py-2.5 px-3 flex flex-col items-center justify-center hover:bg-white/[0.02] transition cursor-pointer"
          >
            <span className="text-base font-semibold text-white leading-tight">
              {profile.stats?.followersCount || 0}
            </span>
            <span className="text-xs text-secondary font-normal mt-1">
              {t.followers}
            </span>
          </div>

          {/* Divider */}
          <div className="w-[1px] h-9 bg-subtle" />

          {/* Following Box (متابعة) */}
          <div
            onClick={() => profile.id && navigate(ROUTES.PROFILE_FOLLOWING(profile.id))}
            className="flex-1 py-2.5 px-3 flex flex-col items-center justify-center hover:bg-white/[0.02] transition cursor-pointer"
          >
            <span className="text-base font-semibold text-white leading-tight">
              {profile.stats?.followingCount || 0}
            </span>
            <span className="text-xs text-secondary font-normal mt-1">
              {t.following}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
