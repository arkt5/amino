import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';

interface PostActionsSheetProps {
  isOpen: boolean;
  canDelete: boolean;
  onShare: () => void;
  onDelete: () => void;
  onClose: () => void;
}

/**
 * The post's "⋯" menu: share for everyone, delete only for the author or a
 * leader. Bottom sheet in the same floating-card + separate-cancel shape as
 * MessageActionsSheet/AttachMenuSheet (CLAUDE.md section 5, pattern 5).
 */
export const PostActionsSheet: React.FC<PostActionsSheetProps> = ({ isOpen, canDelete, onShare, onDelete, onClose }) => {
  const { t, dir } = useLocale();
  if (!isOpen) return null;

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
          <button
            type="button"
            onClick={onShare}
            className="w-full py-3.5 text-center text-white text-sm font-semibold cursor-pointer hover:bg-white/5 transition-colors"
          >
            {t.postMenuShare}
          </button>
          {canDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="w-full py-3.5 text-center text-danger text-sm font-semibold cursor-pointer border-t border-subtle hover:bg-white/5 transition-colors"
            >
              {t.postMenuDelete}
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
