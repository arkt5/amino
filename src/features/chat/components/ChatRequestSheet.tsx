import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';

interface ChatRequestSheetProps {
  accepting: boolean;
  onAccept: () => void;
  declining: boolean;
  onDecline: () => void;
}

/**
 * Shown instead of the message composer when the current user is the
 * recipient of a still-pending private chat request (see
 * useChatRoom.isPendingForMe) — Instagram-style: the room above stays fully
 * scrollable ("peek the room"), only sending is gated until a decision is
 * made. Not dismissible by a backdrop tap on purpose — accept/decline are
 * the only two ways out, matching the reference design.
 */
export const ChatRequestSheet: React.FC<ChatRequestSheetProps> = ({ accepting, onAccept, declining, onDecline }) => {
  const { t } = useLocale();
  const disabled = accepting || declining;

  return (
    <div className="shrink-0 bg-surface border-t border-subtle rounded-t-2xl px-5 pt-2 pb-5 flex flex-col items-center">
      <div className="w-9 h-1 rounded-full bg-subtle mt-1 mb-3" />
      <h2 className="text-white text-base font-extrabold text-center">{t.chatRequestTitle}</h2>
      <p className="text-secondary text-xs text-center leading-relaxed mt-1.5 px-2 mb-4">{t.chatRequestDesc}</p>
      <div className="w-full flex items-center gap-3">
        <button
          type="button"
          onClick={onDecline}
          disabled={disabled}
          className="flex-1 h-11 rounded-full bg-elevated text-danger text-sm font-bold flex items-center justify-center transition hover:opacity-90 cursor-pointer disabled:opacity-50"
        >
          {declining ? <Spinner size="base" className="border-danger" /> : t.chatRequestDeclineBtn}
        </button>
        <button
          type="button"
          onClick={onAccept}
          disabled={disabled}
          className="flex-1 h-11 rounded-full bg-accent hover:bg-accent-hover text-page text-sm font-extrabold flex items-center justify-center transition cursor-pointer disabled:opacity-50"
        >
          {accepting ? <Spinner size="base" className="border-page" /> : t.chatRequestAcceptBtn}
        </button>
      </div>
    </div>
  );
};
