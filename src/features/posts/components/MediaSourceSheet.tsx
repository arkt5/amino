import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';

interface MediaSourceSheetProps {
  isOpen: boolean;
  onCamera: () => void;
  onGallery: () => void;
  onClose: () => void;
}

/** Where to add a photo from: camera or gallery (GIF search / YouTube are out of scope by product decision). Same shape as AttachMenuSheet. */
export const MediaSourceSheet: React.FC<MediaSourceSheetProps> = ({ isOpen, onCamera, onGallery, onClose }) => {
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
            onClick={onCamera}
            className="w-full py-3.5 text-center text-white text-sm font-semibold cursor-pointer hover:bg-white/5 transition-colors"
          >
            {t.mediaSourceCamera}
          </button>
          <button
            type="button"
            onClick={onGallery}
            className="w-full py-3.5 text-center text-white text-sm font-semibold cursor-pointer border-t border-subtle hover:bg-white/5 transition-colors"
          >
            {t.chatGalleryOption}
          </button>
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
