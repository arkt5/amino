import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';

interface ProfileTopBarProps {
  coins: number;
  isOwnProfile?: boolean;
  onBack?: () => void;
  onOpenMenu?: () => void;
  onEditProfile?: () => void;
  onShareClick?: () => void;
}

export const ProfileTopBar: React.FC<ProfileTopBarProps> = ({
  coins,
  isOwnProfile = true,
  onBack,
  onOpenMenu,
  onEditProfile,
  onShareClick,
}) => {
  const { t, dir } = useLocale();

  return (
    <div className="w-full max-w-md mx-auto flex items-center justify-between px-4 pt-4 pb-2 text-white">
      {/* Start side (Right in RTL, Left in LTR): Back Button + Edit Profile */}
      <div className="flex items-center gap-2.5">
        {/* Back Button */}
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-white/90 hover:text-white transition cursor-pointer shrink-0"
            aria-label={t.goBack}
          >
            <svg
              className={`w-5 h-5 stroke-[2.2] ${dir === 'rtl' ? '' : 'rotate-180'}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        )}

        {/* Edit Profile Button with i18n translation */}
        {isOwnProfile && (
          <button
            type="button"
            onClick={onEditProfile}
            className="px-3 py-1.5 rounded-md bg-elevated/80 hover:bg-subtle border border-subtle text-[12px] font-semibold text-white flex items-center gap-1.5 transition cursor-pointer shrink-0 shadow-xs"
          >
            <svg
              className="w-3.5 h-3.5 text-white/80"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            <span>{t.editProfile}</span>
          </button>
        )}
      </div>

      {/* End side (Left in RTL, Right in LTR): Coins Pill + Share Icon + Menu Icon */}
      <div className="flex items-center gap-2.5">
        {/* Coins Pill (+ 0 A) */}
        <div className="h-7 px-2.5 rounded-full bg-badge-blue flex items-center gap-1.5 text-white text-xs font-semibold shadow-md cursor-pointer select-none shrink-0">
          <span className="text-sm leading-none font-extrabold">+</span>
          <span className="text-xs font-extrabold">{coins}</span>
          <div className="w-4 h-4 rounded-full bg-gold text-gold-contrast text-[10px] font-extrabold flex items-center justify-center border border-subtle">
            A
          </div>
        </div>

        {/* Share Icon */}
        <button
          type="button"
          onClick={onShareClick}
          className="w-8 h-8 flex items-center justify-center text-white/90 hover:text-white transition cursor-pointer rounded-full hover:bg-white/5 shrink-0"
          aria-label={t.shareProfile}
        >
          <svg
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
        </button>

        {/* Three Lines ☰ Menu Icon Triggering Account Menu - Only show for own profile */}
        {isOwnProfile && (
          <button
            type="button"
            onClick={onOpenMenu}
            className="w-8 h-8 flex items-center justify-center text-white/90 hover:text-white rounded-full hover:bg-white/5 transition cursor-pointer shrink-0"
            aria-label="Menu"
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};
