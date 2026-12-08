import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';

interface ChatPrivateSettingsSheetProps {
  isOpen: boolean;
  otherParticipantName: string;
  otherParticipantAvatarUrl?: string;
  pinned: boolean;
  togglingPinned: boolean;
  onTogglePinned: () => void;
  changingBackground: boolean;
  onChangeBackgroundClick: () => void;
  onOpenLeaveConfirm: () => void;
  onClose: () => void;
}

const ChevronIcon: React.FC<{ dir: 'rtl' | 'ltr' }> = ({ dir }) => (
  <svg
    className={`w-4 h-4 text-muted ${dir === 'rtl' ? 'rotate-180' : ''}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

/**
 * Private-chat settings — design ب (edge-to-edge bottom sheet with a drag
 * handle, distinct from MessageActionsSheet/AttachMenuSheet's floating-card
 * style: this one is taller, holds toggle-style rows, not a short static
 * action list). See CLAUDE.md section 5's named-patterns list (#6) for why
 * this stays a sheet instead of a full screen or central modal.
 */
export const ChatPrivateSettingsSheet: React.FC<ChatPrivateSettingsSheetProps> = ({
  isOpen,
  otherParticipantName,
  otherParticipantAvatarUrl,
  pinned,
  togglingPinned,
  onTogglePinned,
  changingBackground,
  onChangeBackgroundClick,
  onOpenLeaveConfirm,
  onClose,
}) => {
  const { t, dir } = useLocale();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center" dir={dir}>
      <button
        type="button"
        aria-label={t.cancel}
        className="fixed inset-0 bg-black/60 cursor-default w-full h-full border-0 p-0"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md bg-surface border-t border-subtle rounded-t-2xl overflow-hidden z-10 max-h-[80vh] flex flex-col">
        <div className="w-9 h-1 rounded-full bg-subtle mx-auto mt-2.5 mb-1 shrink-0" />

        <div className="flex items-center justify-center py-4 shrink-0">
          <div className="w-14 h-14 rounded-full bg-elevated border-2 border-subtle overflow-hidden flex items-center justify-center text-base font-bold text-secondary">
            {otherParticipantAvatarUrl ? (
              <img src={otherParticipantAvatarUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              otherParticipantName.charAt(0)
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Do Not Disturb — not built yet, see CLAUDE.md "متبقٍ مؤجل". No onClick, no invented behavior. */}
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-subtle/60">
            <span className="text-[13.5px] text-muted">{t.chatDoNotDisturbLabel}</span>
            <div className="w-9.5 h-5.5 rounded-full bg-elevated shrink-0" />
          </div>

          <button
            type="button"
            onClick={onTogglePinned}
            disabled={togglingPinned}
            aria-label={t.chatPinToMyChatsLabel}
            className="w-full flex items-center justify-between px-4 py-3.5 border-b border-subtle/60 cursor-pointer hover:bg-white/5 transition-colors disabled:opacity-60"
          >
            <span className="text-[13.5px] text-white">{t.chatPinToMyChatsLabel}</span>
            {togglingPinned ? (
              <Spinner size="sm" />
            ) : (
              <div
                className={`w-9.5 h-5.5 rounded-full p-0.5 transition-colors duration-300 ease-in-out flex items-center shrink-0 ${
                  pinned ? 'bg-accent' : 'bg-subtle'
                }`}
              >
                <div
                  className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transform transition-transform duration-300 ease-in-out ${
                    pinned ? (dir === 'rtl' ? '-translate-x-4' : 'translate-x-4') : 'translate-x-0'
                  }`}
                />
              </div>
            )}
          </button>

          {/* Bubble shape — not built yet, see CLAUDE.md "متبقٍ مؤجل". No onClick, no invented behavior. */}
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-subtle/60">
            <span className="text-[13.5px] text-muted">{t.chatBubbleShapeLabel}</span>
            <ChevronIcon dir={dir} />
          </div>

          <button
            type="button"
            onClick={onChangeBackgroundClick}
            disabled={changingBackground}
            className="w-full flex items-center justify-between px-4 py-3.5 cursor-pointer hover:bg-white/5 transition-colors disabled:opacity-60"
          >
            <span className="text-[13.5px] text-white">{t.chatChangeBackgroundLabel}</span>
            {changingBackground ? <Spinner size="sm" /> : <ChevronIcon dir={dir} />}
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenLeaveConfirm}
          className="m-4 py-3.5 rounded-xl bg-danger text-white text-sm font-extrabold text-center cursor-pointer hover:opacity-90 transition-opacity shrink-0"
        >
          {t.chatLeaveConversationBtn}
        </button>
      </div>
    </div>
  );
};
