import React from 'react';
import { useLocale } from '../context/LocaleContext.tsx';
import { MainTabType } from './BottomNav.tsx';

interface PlaceholderTabProps {
  titleKey: 'navAmino' | 'navStore';
  tabType: MainTabType;
  onBackToDiscover: () => void;
}

export const PlaceholderTab: React.FC<PlaceholderTabProps> = ({ titleKey, onBackToDiscover }) => {
  const { t } = useLocale();

  return (
    <div className="min-h-screen bg-page text-white flex flex-col items-center justify-center px-6 pb-24 text-center select-none">
      <div className="w-20 h-20 rounded-2xl bg-surface border border-subtle flex items-center justify-center text-accent mb-6 shadow-xl">
        <svg
          className="w-10 h-10 animate-pulse"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
        </svg>
      </div>

      <h1 className="text-2xl font-extrabold mb-2 text-white">
        {t[titleKey]} - {t.comingSoon}
      </h1>
      <p className="text-sm text-secondary max-w-xs mb-8">
        {t.comingSoonDesc}
      </p>

      <button
        type="button"
        onClick={onBackToDiscover}
        className="px-6 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-page font-semibold text-sm transition cursor-pointer shadow-lg shadow-accent/20"
      >
        {t.backToDiscover}
      </button>
    </div>
  );
};
