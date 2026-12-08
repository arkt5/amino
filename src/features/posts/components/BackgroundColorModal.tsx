import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { QUESTION_BG_KEYS, QuestionBgKey } from '../types/post.types.ts';
import { QUESTION_BG_SWATCH } from './postBackground.ts';
import { CheckIcon } from './PostIcons.tsx';

interface BackgroundColorModalProps {
  isOpen: boolean;
  selected?: QuestionBgKey;
  onSelect: (key: QuestionBgKey | undefined) => void;
  onClose: () => void;
}

/** Centred picker over a small fixed set of choices (CLAUDE.md section 5 pattern 2). */
export const BackgroundColorModal: React.FC<BackgroundColorModalProps> = ({ isOpen, selected, onSelect, onClose }) => {
  const { t, dir } = useLocale();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn" dir={dir}>
      <button type="button" aria-label={t.cancel} className="absolute inset-0 w-full h-full cursor-default" onClick={onClose} />
      <div className="relative w-full max-w-xs bg-surface border border-subtle rounded-xl p-5 shadow-2xl">
        <h2 className="text-base font-extrabold text-white text-center mb-4">{t.bgPickerTitle}</h2>
        <div className="grid grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onSelect(undefined)}
            aria-label={t.bgNone}
            className={`aspect-square rounded-lg border-2 flex items-center justify-center text-xs font-bold text-secondary cursor-pointer ${
              selected === undefined ? 'border-accent' : 'border-subtle'
            }`}
          >
            {t.bgNone}
          </button>
          {QUESTION_BG_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              aria-label={key}
              className={`aspect-square rounded-lg border-2 flex items-center justify-center cursor-pointer ${QUESTION_BG_SWATCH[key]} ${
                selected === key ? 'border-white' : 'border-transparent'
              }`}
            >
              {selected === key && <CheckIcon className="w-5 h-5 text-white" />}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full py-2.5 rounded-lg bg-elevated text-white text-sm font-bold cursor-pointer hover:bg-subtle transition-colors"
        >
          {t.cancel}
        </button>
      </div>
    </div>
  );
};
