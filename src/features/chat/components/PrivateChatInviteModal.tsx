import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';

interface PrivateChatInviteModalProps {
  isOpen: boolean;
  message: string;
  onMessageChange: (value: string) => void;
  isSubmitting: boolean;
  errorMsg: string | null;
  onSend: () => void;
  onClose: () => void;
}

export const PrivateChatInviteModal: React.FC<PrivateChatInviteModalProps> = ({
  isOpen,
  message,
  onMessageChange,
  isSubmitting,
  errorMsg,
  onSend,
  onClose,
}) => {
  const { t, dir } = useLocale();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn select-none"
      dir={dir}
    >
      <div className="w-full max-w-xs bg-surface border border-subtle rounded-2xl p-5 shadow-2xl">
        <h4 className="text-base font-extrabold text-white text-center mb-4">{t.chatInviteTitle}</h4>

        <input
          type="text"
          value={message}
          onChange={(e) => onMessageChange(e.target.value)}
          placeholder={t.chatInvitePlaceholder}
          maxLength={500}
          disabled={isSubmitting}
          className="w-full h-11 px-3.5 mb-4 rounded-xl bg-elevated border border-subtle focus:border-accent text-white text-sm outline-none transition placeholder:text-secondary disabled:opacity-60"
        />

        {errorMsg && (
          <p className="text-xs text-danger text-center mb-3 leading-relaxed">{errorMsg}</p>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 py-2.5 rounded-xl bg-elevated hover:bg-subtle text-xs font-semibold text-white transition cursor-pointer border border-subtle disabled:opacity-50"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={onSend}
            disabled={isSubmitting}
            className="flex-1 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-page text-xs font-semibold transition cursor-pointer flex items-center justify-center disabled:opacity-50"
          >
            {isSubmitting ? <Spinner size="sm" /> : t.chatInviteSendBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
