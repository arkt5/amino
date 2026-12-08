import React, { useState } from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { COMMUNITY_TEMPLATES } from '../constants/communityTemplates.ts';
import { CommunityTemplate } from '../types/communities.types.ts';

interface CommunityTypeSelectPageProps {
  onBack: () => void;
  onSelectType: (template: CommunityTemplate) => void;
}

export const CommunityTypeSelectPage: React.FC<CommunityTypeSelectPageProps> = ({
  onBack,
  onSelectType,
}) => {
  const { t, dir } = useLocale();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleAccordion = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="min-h-screen bg-page text-white flex flex-col pb-12 select-none" dir={dir}>
      {/* Header with standard Back Navigation */}
      <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md px-4 py-3.5 flex items-center gap-3 border-b border-subtle">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 active:scale-95 flex items-center justify-center text-white transition cursor-pointer"
          aria-label={t.goBack}
        >
          <svg
            className={`w-5 h-5 ${dir === 'rtl' ? 'rotate-180' : ''}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <h1 className="text-base sm:text-lg font-semibold text-white tracking-wide">
          {t.selectCommunityType}
        </h1>
      </header>

      {/* Main List */}
      <main className="max-w-md mx-auto w-full px-4 pt-4 flex flex-col gap-3">
        {COMMUNITY_TEMPLATES.map((template) => {
          const isExpanded = expandedId === template.id;
          const name = t[template.nameKey as keyof typeof t] as string;
          const desc = t[template.descKey as keyof typeof t] as string;
          const details = t[template.detailsKey as keyof typeof t] as string;

          return (
            <div
              key={template.id}
              className={`w-full rounded-xl overflow-hidden shadow-lg transition-all duration-300 ${template.bgColor} border border-subtle`}
            >
              {/* Header Card (Clickable to Toggle Accordion) */}
              <button
                type="button"
                onClick={() => toggleAccordion(template.id)}
                className="w-full p-4 flex items-center justify-between gap-3.5 text-left cursor-pointer hover:brightness-105 active:brightness-95 transition"
                dir={dir}
              >
                {/* Left Side: Icon & Titles */}
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-black/20 backdrop-blur-xs flex items-center justify-center text-2xl shrink-0 shadow-inner">
                    {template.emoji}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-extrabold text-white leading-snug truncate drop-shadow-xs">
                      {name}
                    </h3>
                    <p className="text-xs text-white/85 line-clamp-2 mt-0.5 font-normal leading-relaxed">
                      {desc}
                    </p>
                  </div>
                </div>

                {/* Right Side: Chevron Arrow */}
                <div className="w-8 h-8 rounded-full bg-black/15 flex items-center justify-center shrink-0">
                  <svg
                    className={`w-4 h-4 text-white transition-transform duration-300 ${
                      isExpanded
                        ? 'rotate-90'
                        : dir === 'rtl'
                        ? 'rotate-180'
                        : 'rotate-0'
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </div>
              </button>

              {/* Accordion Expanded Content (Stage 2) */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-1 bg-black/25 backdrop-blur-sm border-t border-subtle flex flex-col gap-3.5 animate-fadeIn">
                  {/* Detailed Description */}
                  <p className="text-xs sm:text-sm text-white/95 leading-relaxed font-normal">
                    {details}
                  </p>

                  {/* Bullet Points */}
                  <div className="flex flex-col gap-2 py-1">
                    {template.pointsKeys.map((pointKey, idx) => {
                      const pointText = t[pointKey as keyof typeof t] as string;
                      return (
                        <div key={idx} className="flex items-start gap-2.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-white mt-1.5 shrink-0" />
                          <span className="text-xs text-white/90 font-normal leading-tight">
                            {pointText}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Bottom Green Create Button */}
                  <button
                    type="button"
                    onClick={() => onSelectType(template)}
                    className="w-full py-2.5 px-4 rounded-xl bg-success hover:bg-success-hover active:scale-[0.98] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition cursor-pointer mt-1"
                  >
                    <span>{t.createBtn}</span>
                    <svg
                      className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </main>
    </div>
  );
};
