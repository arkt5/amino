import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { SettingsMenuKey } from '../types/settings.types.ts';

interface SettingsPlaceholderPageProps {
  title: string;
  itemKey: SettingsMenuKey;
  onBack: () => void;
}

export const SettingsPlaceholderPage: React.FC<SettingsPlaceholderPageProps> = ({
  title,
  onBack,
}) => {
  const { t, dir } = useLocale();

  return (
    <div className="min-h-screen bg-page text-white flex flex-col select-none" dir={dir}>
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md px-4 py-3.5 border-b border-subtle flex items-center justify-between">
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

        <h1 className="text-base font-semibold text-white tracking-wide">{title}</h1>

        <div className="w-9 h-9" />
      </header>

      {/* Main Placeholder Body */}
      <main className="max-w-md mx-auto w-full px-4 pt-16 flex-1 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-xl bg-surface border border-subtle flex items-center justify-center text-accent mb-4 shadow-lg">
          <svg
            className="w-8 h-8 stroke-[1.8]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        </div>

        <h3 className="text-base font-semibold text-white mb-2">{title}</h3>
        <p className="text-xs text-secondary max-w-xs leading-relaxed font-normal">
          {t.comingSoonDesc}
        </p>

        <button
          type="button"
          onClick={onBack}
          className="mt-6 px-5 py-2 rounded-xl bg-accent hover:bg-accent-hover text-page font-semibold text-xs transition cursor-pointer shadow-md"
        >
          {t.cancel}
        </button>
      </main>
    </div>
  );
};
