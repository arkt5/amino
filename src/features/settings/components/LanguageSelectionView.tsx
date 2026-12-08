import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { SupportedLocale } from '../../../core/i18n/translations.ts';

interface LanguageSelectionViewProps {
  onBack: () => void;
}

export const LanguageSelectionView: React.FC<LanguageSelectionViewProps> = ({ onBack }) => {
  const { locale, setLocale, t, dir } = useLocale();

  const languageOptions: Array<{ code: SupportedLocale; title: string; subtitle: string }> = [
    {
      code: 'ar',
      title: 'العربية',
      subtitle: 'العربية',
    },
    {
      code: 'en',
      title: 'English',
      subtitle: 'الإنجليزية',
    },
    {
      code: 'ru',
      title: 'Русский',
      subtitle: 'الروسية',
    },
  ];

  const handleSelectLanguage = (code: SupportedLocale) => {
    setLocale(code);
  };

  return (
    <div className="min-h-screen bg-page text-white flex flex-col select-none" dir={dir}>
      {/* Header with ✓ (Confirm/Save) and ✕ (Close) matching photo_2026-08-22_21-51-45 */}
      <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md px-4 py-3.5 border-b border-subtle flex items-center justify-between">
        {/* Left icon (Checkmark for saving/done) */}
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 text-accent transition cursor-pointer"
          aria-label="Confirm"
        >
          <svg
            className="w-6 h-6 stroke-[2.5]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </button>

        {/* Title: اللغة */}
        <h1 className="text-base font-semibold text-white tracking-wide">
          {t.languageSelectTitle}
        </h1>

        {/* Right icon: ✕ Close */}
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 text-white/90 hover:text-white transition cursor-pointer"
          aria-label="Close"
        >
          <svg
            className="w-5 h-5 stroke-[2.5]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </header>

      {/* Language List matching design in photo_2026-08-22_21-51-45 */}
      <main className="max-w-md mx-auto w-full px-4 pt-4 flex-1">
        <div className="bg-surface/90 rounded-xl overflow-hidden border border-subtle divide-y divide-subtle shadow-lg">
          {languageOptions.map((item) => {
            const isSelected = locale === item.code;
            return (
              <div
                key={item.code}
                onClick={() => handleSelectLanguage(item.code)}
                className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-white/5 transition cursor-pointer"
              >
                {/* Checkmark icon if selected (on the left side in RTL) */}
                <div className="w-6 h-6 flex items-center justify-center">
                  {isSelected ? (
                    <svg
                      className="w-5 h-5 text-success stroke-[3]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : null}
                </div>

                {/* Language Name & Subtitle */}
                <div className="text-right">
                  <span className="text-sm font-semibold text-white block">
                    {item.title}
                  </span>
                  <span className="text-xs text-secondary block font-normal">
                    {item.subtitle}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};
