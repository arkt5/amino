import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { POLL_DURATION_DAYS } from '../types/post.types.ts';
import { formatDays } from './postFormat.ts';

interface PollDurationModalProps {
  isOpen: boolean;
  selected: number;
  onSelect: (days: number) => void;
  onClose: () => void;
}

/** Centred pick among a few fixed durations (CLAUDE.md section 5 pattern 2, like LanguageSelectModal). */
export const PollDurationModal: React.FC<PollDurationModalProps> = ({ isOpen, selected, onSelect, onClose }) => {
  const { t, dir, locale } = useLocale();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn" dir={dir}>
      <button type="button" aria-label={t.cancel} className="absolute inset-0 w-full h-full cursor-default" onClick={onClose} />
      <div className="relative w-full max-w-xs bg-surface border border-subtle rounded-xl p-5 shadow-2xl">
        <h2 className="text-base font-extrabold text-white text-center mb-4">{t.createPollDurationTitle}</h2>
        <div className="flex flex-col gap-2">
          {POLL_DURATION_DAYS.map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => onSelect(days)}
              className={`w-full py-3 rounded-lg text-sm font-bold cursor-pointer border transition-colors ${
                days === selected ? 'bg-accent text-page border-accent' : 'bg-elevated text-white border-subtle hover:bg-subtle'
              }`}
            >
              {formatDays(days, locale)}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full py-2.5 rounded-lg text-secondary text-sm font-bold cursor-pointer hover:text-white"
        >
          {t.cancel}
        </button>
      </div>
    </div>
  );
};
