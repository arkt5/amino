import React, { useEffect, useState } from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { copyToClipboard } from '../../../core/utils/copyToClipboard.ts';

interface ShareProfileSheetProps {
  /** Full absolute URL to share — callers build this (e.g. a profile page or
   * a community member page), keeping this component route-agnostic. */
  shareUrl: string;
  username?: string;
  isOpen: boolean;
  onClose: () => void;
}

export const ShareProfileSheet: React.FC<ShareProfileSheetProps> = ({
  shareUrl,
  username = '',
  isOpen,
  onClose,
}) => {
  const { t } = useLocale();
  const { showToastKey } = useToast();
  const [canSystemShare, setCanSystemShare] = useState<boolean>(false);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      setCanSystemShare(true);
    }
  }, []);

  if (!isOpen) return null;

  const handleCopyLink = async () => {
    const ok = await copyToClipboard(shareUrl);
    showToastKey(ok ? 'linkCopied' : 'copyLinkFailed', ok ? 'success' : 'error');
  };

  const handleSystemShare = async () => {
    if (navigator?.share) {
      try {
        await navigator.share({
          title: username || t.shareProfile,
          url: shareUrl,
        });
      } catch (err: unknown) {
        // User cancelling share is normal, don't show error unless it's not AbortError
        if (err instanceof Error && err.name !== 'AbortError') {
          showToastKey('copyLinkFailed', 'error');
        }
      }
    }
  };

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedUsername = encodeURIComponent(username || t.shareProfile);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <button
        type="button"
        aria-label={t.cancel}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity cursor-default w-full h-full border-0 p-0"
        onClick={onClose}
      />

      {/* Bottom Sheet */}
      <div
        className="relative w-full max-w-md bg-surface border-t border-x border-subtle rounded-t-2xl p-5 pt-3 shadow-2xl z-10 animate-in slide-in-from-bottom duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle Bar */}
        <div className="flex justify-center mb-5">
          <div className="w-12 h-1 bg-white/20 rounded-full" />
        </div>

        {/* Copy Link Button */}
        <button
          type="button"
          onClick={handleCopyLink}
          className="w-full py-3 px-4 mb-6 rounded-full border border-accent text-accent hover:bg-accent/10 transition-colors flex items-center justify-center gap-2 text-sm font-semibold cursor-pointer"
        >
          <span>{t.copyLink}</span>
          <svg
            className="w-4 h-4 transform rotate-[-45deg]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
            />
          </svg>
        </button>

        {/* Share Buttons Grid */}
        <div className="grid grid-cols-4 gap-3">
          {/* SMS / Message Button */}
          <a
            href={`sms:?body=${encodedUrl}`}
            className="flex flex-col items-center gap-2 group cursor-pointer"
          >
            <div className="w-14 h-14 rounded-xl bg-[#00c853] hover:brightness-110 transition-all flex items-center justify-center text-white shadow-lg">
              <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
              </svg>
            </div>
            <span className="text-xs text-secondary group-hover:text-white transition-colors">
              {t.shareViaMessage}
            </span>
          </a>

          {/* Email Button */}
          <a
            href={`mailto:?subject=${encodedUsername}&body=${encodedUrl}`}
            className="flex flex-col items-center gap-2 group cursor-pointer"
          >
            <div className="w-14 h-14 rounded-xl bg-[#0084ff] hover:brightness-110 transition-all flex items-center justify-center text-white shadow-lg">
              <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
              </svg>
            </div>
            <span className="text-xs text-secondary group-hover:text-white transition-colors">
              {t.shareViaEmail}
            </span>
          </a>

          {/* WhatsApp Button */}
          <a
            href={`https://wa.me/?text=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-2 group cursor-pointer"
          >
            <div className="w-14 h-14 rounded-xl bg-[#25d366] hover:brightness-110 transition-all flex items-center justify-center text-white shadow-lg">
              <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 012.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.196 8.196 0 01-1.26-4.36c0-4.54 3.7-8.24 8.24-8.24m4.52 11.66c-.25.7-.99 1.28-1.74 1.44-.51.11-1.18.2-3.43-.74-2.87-1.2-4.73-4.12-4.88-4.31-.14-.19-1.17-1.56-1.17-2.97 0-1.41.74-2.11 1-2.4.26-.29.58-.36.77-.36.2 0 .39 0 .56.01.18.01.42-.07.66.5.25.59.85 2.08.93 2.23.08.15.13.33.03.53-.1.2-.15.33-.3.51-.15.17-.32.39-.46.52-.15.15-.31.31-.13.62.18.31.79 1.3 1.7 2.11 1.17 1.04 2.15 1.36 2.46 1.51.31.15.49.13.67-.08.18-.21.78-.91.99-1.22.21-.31.42-.26.7-.15.28.11 1.79.84 2.1 1 .31.15.51.23.59.36.08.13.08.75-.17 1.45z" />
              </svg>
            </div>
            <span className="text-xs text-secondary group-hover:text-white transition-colors">
              {t.shareViaWhatsapp}
            </span>
          </a>

          {/* System Share (Other) Button */}
          {canSystemShare && (
            <button
              type="button"
              onClick={handleSystemShare}
              className="flex flex-col items-center gap-2 group cursor-pointer"
            >
              <div className="w-14 h-14 rounded-xl bg-elevated hover:bg-subtle transition-all flex items-center justify-center text-white shadow-lg">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <circle cx="5" cy="12" r="2" />
                  <circle cx="12" cy="12" r="2" />
                  <circle cx="19" cy="12" r="2" />
                </svg>
              </div>
              <span className="text-xs text-secondary group-hover:text-white transition-colors">
                {t.shareViaOther}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
