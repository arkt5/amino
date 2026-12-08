import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';

interface ChatRowActionsSheetProps {
  isOpen: boolean;
  isPinned: boolean;
  togglingPinned: boolean;
  onTogglePinned: () => void;
  onDelete: () => void;
  onClose: () => void;
}

/**
 * Long-press context menu for a "دردشاتي" list row — pin/unpin (works for
 * either chat type, see chatService.updateMembership) and delete (same
 * function as leaving the chat, see useChatHub.confirmDeleteChat). No
 * "unread" row — this project has no unread-tracking data model at all, so
 * there was nothing to wire it to (see CLAUDE.md). Same visual pattern as
 * MessageActionsSheet (grouped rows + separate cancel box), not
 * ChatPrivateSettingsSheet's edge-to-edge toggle-row shape — this is a short
 * static action list, not a settings panel.
 */
export const ChatRowActionsSheet: React.FC<ChatRowActionsSheetProps> = ({
  isOpen,
  isPinned,
  togglingPinned,
  onTogglePinned,
  onDelete,
  onClose,
}) => {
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
            onClick={onTogglePinned}
            disabled={togglingPinned}
            className="w-full py-3.5 text-center text-white text-sm font-semibold cursor-pointer hover:bg-white/5 transition-colors disabled:opacity-60"
          >
            {isPinned ? t.chatUnpinAction : t.chatPinAction}
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="w-full py-3.5 text-center text-danger text-sm font-bold cursor-pointer hover:bg-white/5 transition-colors border-t border-subtle"
          >
            {t.chatRowDeleteAction}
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
