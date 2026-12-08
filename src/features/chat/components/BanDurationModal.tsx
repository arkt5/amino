import React, { useEffect, useState } from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';

const MIN_HOURS = 1;
const MAX_HOURS = 720;

interface BanDurationModalProps {
  isOpen: boolean;
  /** Description built by the caller (prefix + target name + suffix) — this component has no access to who's being banned. */
  description: string;
  isLoading: boolean;
  onConfirm: (hours: number) => void;
  onClose: () => void;
}

/**
 * The "kick + ban" compact control — a single hour stepper, not a full
 * screen or a plain ConfirmModal (CLAUDE.md section 5's "اختيار من عدد
 * قليل من خيارات ثابتة" exception, same reasoning as ChatPrivateSettingsSheet's
 * own documented pattern deviation: one number input, not a form). Resets
 * to 1 hour every time it opens for a new target.
 */
export const BanDurationModal: React.FC<BanDurationModalProps> = ({
  isOpen,
  description,
  isLoading,
  onConfirm,
  onClose,
}) => {
  const { t, dir } = useLocale();
  const [hours, setHours] = useState(MIN_HOURS);

  useEffect(() => {
    if (isOpen) setHours(MIN_HOURS);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn select-none"
      dir={dir}
    >
      <div className="w-full max-w-xs bg-surface border border-subtle rounded-xl p-5 shadow-2xl text-center">
        <h4 className="text-base font-semibold text-white mb-1">{t.chatBanHoursTitle}</h4>
        <p className="text-xs text-secondary leading-relaxed mb-4">{description}</p>

        <div className="flex items-center justify-center gap-4 mb-5">
          <button
            type="button"
            onClick={() => setHours((h) => Math.max(MIN_HOURS, h - 1))}
            disabled={hours <= MIN_HOURS}
            className="w-9 h-9 rounded-full bg-elevated border border-subtle text-white text-lg font-bold flex items-center justify-center hover:bg-subtle transition cursor-pointer disabled:opacity-40 disabled:cursor-default"
          >
            −
          </button>
          <span className="text-lg font-extrabold text-white min-w-[80px]">
            {hours} {t.chatBanHoursUnit}
          </span>
          <button
            type="button"
            onClick={() => setHours((h) => Math.min(MAX_HOURS, h + 1))}
            disabled={hours >= MAX_HOURS}
            className="w-9 h-9 rounded-full bg-elevated border border-subtle text-white text-lg font-bold flex items-center justify-center hover:bg-subtle transition cursor-pointer disabled:opacity-40 disabled:cursor-default"
          >
            +
          </button>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 py-2.5 rounded-xl bg-elevated hover:bg-subtle text-xs font-semibold text-white transition cursor-pointer border border-subtle"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={() => onConfirm(hours)}
            disabled={isLoading}
            className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-white transition cursor-pointer flex items-center justify-center bg-danger hover:opacity-90"
          >
            {isLoading ? <Spinner size="sm" /> : t.chatKickBanAction}
          </button>
        </div>
      </div>
    </div>
  );
};
