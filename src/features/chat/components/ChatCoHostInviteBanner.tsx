import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';

interface ChatCoHostInviteBannerProps {
  accepting: boolean;
  declining: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

/**
 * Non-blocking banner shown only to a member with a pending co-host
 * invite — a plain `shrink-0` element in the room's flex column, never
 * `fixed`/backdrop (unlike the six documented bottom-sheet/modal patterns
 * in CLAUDE.md section 5). The invitee is already an active member
 * chatting normally; blocking the message list or input for this would
 * contradict that, so the messages above and the input below both stay
 * fully usable while this shows (same "peek, don't block" reasoning as
 * ChatRequestSheet's own documented exception, pattern #7).
 */
export const ChatCoHostInviteBanner: React.FC<ChatCoHostInviteBannerProps> = ({
  accepting,
  declining,
  onAccept,
  onDecline,
}) => {
  const { t } = useLocale();

  return (
    <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-2.5 bg-badge-blue/10 border-b border-badge-blue/30">
      <span className="text-xs font-semibold text-white flex-1">{t.chatCoHostInviteBannerText}</span>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onDecline}
          disabled={accepting || declining}
          className="px-3 py-1.5 rounded-lg bg-elevated border border-subtle text-white text-xs font-semibold hover:bg-subtle transition cursor-pointer disabled:opacity-50"
        >
          {declining ? <Spinner size="xs" /> : t.chatCoHostDeclineBtn}
        </button>
        <button
          type="button"
          onClick={onAccept}
          disabled={accepting || declining}
          className="px-3 py-1.5 rounded-lg bg-badge-blue text-white text-xs font-bold hover:opacity-90 transition cursor-pointer disabled:opacity-50"
        >
          {accepting ? <Spinner size="xs" /> : t.chatCoHostAcceptBtn}
        </button>
      </div>
    </div>
  );
};
