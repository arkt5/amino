import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';

interface MessageActionsSheetProps {
  isOpen: boolean;
  /** False for non-text (image/audio) messages — there's no text body to copy. */
  canCopy: boolean;
  canDelete: boolean;
  onCopy: () => void;
  onDelete: () => void;
  onClose: () => void;
}

/** Long-press message actions — design أ (bottom sheet: grouped rows + separate cancel box). */
export const MessageActionsSheet: React.FC<MessageActionsSheetProps> = ({
  isOpen,
  canCopy,
  canDelete,
  onCopy,
  onDelete,
  onClose,
}) => {
  const { t, dir } = useLocale();

  if (!isOpen) return null;
  // Nothing offered for this message (e.g. a media message, not own) — no
  // point opening an empty sheet.
  if (!canCopy && !canDelete) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" dir={dir}>
      <button
        type="button"
        aria-label={t.cancel}
        className="fixed inset-0 bg-black/70 cursor-default w-full h-full border-0 p-0"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md p-3 z-10">
        <div className="bg-surface border border-subtle rounded-2xl overflow-hidden mb-2.5">
          {canCopy && (
            <button
              type="button"
              onClick={onCopy}
              className="w-full py-3.5 text-center text-white text-sm font-semibold cursor-pointer hover:bg-white/5 transition-colors"
            >
              {t.chatCopyText}
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={onDelete}
              className={`w-full py-3.5 text-center text-danger text-sm font-bold cursor-pointer hover:bg-white/5 transition-colors ${
                canCopy ? 'border-t border-subtle' : ''
              }`}
            >
              {t.chatDeleteMessage}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full bg-surface border border-subtle rounded-2xl py-3.5 text-center text-accent text-sm font-extrabold cursor-pointer hover:bg-white/5 transition-colors"
        >
          {t.cancel}
        </button>
      </div>
    </div>
  );
};
