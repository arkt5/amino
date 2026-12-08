import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';

interface JoinCommunityCardProps {
  onClick?: () => void;
}

export const JoinCommunityCard: React.FC<JoinCommunityCardProps> = ({ onClick }) => {
  const { t } = useLocale();

  return (
    <div
      onClick={onClick}
      className="w-32 sm:w-36 h-48 sm:h-52 rounded-xl bg-elevated border border-subtle hover:border-accent/50 flex flex-col items-center justify-between p-3.5 shrink-0 shadow-lg relative overflow-hidden select-none group cursor-pointer transition-all duration-200 hover:scale-[1.02] active:scale-95"
    >
      {/* Top Plus Icon Badge in White Pill */}
      <div className="w-full flex justify-end">
        <div className="w-9 h-9 rounded-xl bg-white/95 text-page group-hover:bg-accent flex items-center justify-center shadow-md transition-colors">
          <svg
            className="w-5 h-5 stroke-[3]"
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
      </div>

      {/* Centered / Bottom Text: إنضم إلى منتدى */}
      <div className="w-full text-center pb-3">
        <p className="text-sm sm:text-[15px] font-semibold text-white group-hover:text-accent transition-colors leading-snug tracking-wide">
          {t.joinCommunity}
        </p>
      </div>
    </div>
  );
};
