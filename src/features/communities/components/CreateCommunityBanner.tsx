import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';

interface CreateCommunityBannerProps {
  onClick?: () => void;
}

export const CreateCommunityBanner: React.FC<CreateCommunityBannerProps> = ({ onClick }) => {
  const { t } = useLocale();

  return (
    <div className="w-full my-4">
      <button
        type="button"
        onClick={onClick}
        className="w-full h-12 rounded-xl bg-transparent border-[1.5px] border-white/85 flex items-center justify-center gap-2.5 px-4 shadow-sm select-none hover:bg-white/[0.05] active:scale-[0.98] transition cursor-pointer"
      >
        {/* Label: أنشئ الخاص بك! in bright cyan */}
        <span className="text-sm sm:text-base font-extrabold text-accent tracking-wide">
          {t.createYourOwn}
        </span>

        {/* Distinctive Teal/Cyan Plus Icon */}
        <div className="w-6 h-6 rounded-md bg-accent text-page flex items-center justify-center font-extrabold shadow-xs">
          <svg
            className="w-4 h-4 stroke-[3.5]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </div>
      </button>
    </div>
  );
};
