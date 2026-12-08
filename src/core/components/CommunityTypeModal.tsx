import React from 'react';
import { useCommunityFilter } from '../context/CommunityFilterContext.tsx';
import { useLocale } from '../context/LocaleContext.tsx';
import { SupportedLocale } from '../i18n/translations.ts';

interface CommunityTypeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface LanguageOption {
  id: SupportedLocale;
  primaryLabel: string;
  secondaryLabel: string;
}

const LANGUAGE_OPTIONS: LanguageOption[] = [
  { id: 'ar', primaryLabel: 'العربية', secondaryLabel: 'العربية' },
  { id: 'en', primaryLabel: 'English', secondaryLabel: 'الإنجليزية' },
  { id: 'ru', primaryLabel: 'Русский', secondaryLabel: 'الروسية' },
];

export const CommunityTypeModal: React.FC<CommunityTypeModalProps> = ({ isOpen, onClose }) => {
  const { communityType, setCommunityType } = useCommunityFilter();
  const { t } = useLocale();

  if (!isOpen) return null;

  const handleSelectType = (selectedId: SupportedLocale) => {
    setCommunityType(selectedId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none animate-fadeIn">
      {/* Modal Card */}
      <div
        className="w-full max-w-[340px] bg-white rounded-xl shadow-2xl overflow-hidden text-center transform transition-all border border-subtle"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="pt-6 pb-4 px-6 border-b border-gray-100">
          <h3 className="text-[17px] font-semibold text-gray-800 tracking-tight">
            {t.communityTypeTitle}
          </h3>
        </div>

        {/* Community Type Options List */}
        <div className="py-1">
          {LANGUAGE_OPTIONS.map((lang, index) => {
            const isSelected = communityType === lang.id;
            return (
              <React.Fragment key={lang.id}>
                <button
                  type="button"
                  onClick={() => handleSelectType(lang.id)}
                  className="w-full px-6 py-3.5 flex items-center justify-between hover:bg-gray-50 active:bg-gray-100 transition-colors cursor-pointer text-right"
                  dir="rtl"
                >
                  {/* Green checkmark on left if selected */}
                  <div className="w-6 flex items-center justify-center">
                    {isSelected && (
                      <svg
                        className="w-5 h-5 text-success stroke-[2.5]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>

                  {/* Language Names */}
                  <div className="flex items-center gap-2 text-right">
                    <span
                      className={`text-[15px] font-semibold ${
                        isSelected ? 'text-gray-900' : 'text-gray-600'
                      }`}
                    >
                      {lang.primaryLabel}
                    </span>
                    <span className="text-xs text-secondary">
                      ({lang.secondaryLabel})
                    </span>
                  </div>
                </button>
                {index < LANGUAGE_OPTIONS.length - 1 && (
                  <div className="mx-6 border-b border-gray-100" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Footer with Cancel button */}
        <div className="p-4 bg-gray-50/70 border-t border-gray-100 flex justify-center">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-gray-200/80 hover:bg-gray-300 active:bg-gray-400/80 text-gray-700 font-semibold text-sm transition-colors cursor-pointer"
          >
            {t.cancel}
          </button>
        </div>
      </div>
    </div>
  );
};
