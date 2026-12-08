import React from 'react';
import { useLocale } from '../context/LocaleContext.tsx';
import { Spinner } from './Spinner.tsx';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDestructive?: boolean;
  isLoading?: boolean;
  zIndexClassName?: string;
  onConfirm: () => void;
  onClose: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  description,
  confirmLabel,
  cancelLabel,
  isDestructive = true,
  isLoading = false,
  zIndexClassName = 'z-50',
  onConfirm,
  onClose,
}) => {
  const { t, dir } = useLocale();

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 ${zIndexClassName} flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn select-none`}
      dir={dir}
    >
      <div className="w-full max-w-xs bg-surface border border-subtle rounded-xl p-5 shadow-2xl text-center">
        {/* Icon */}
        <div
          className={`w-12 h-12 rounded-full mx-auto flex items-center justify-center mb-3 ${
            isDestructive
              ? 'bg-red-500/15 border border-red-500/30 text-red-400'
              : 'bg-accent/15 border border-accent/30 text-accent'
          }`}
        >
          {isDestructive ? (
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          ) : (
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          )}
        </div>

        <h4 className="text-base font-semibold text-white mb-2">{title}</h4>
        <p className="text-xs text-secondary leading-relaxed mb-5">{description}</p>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 py-2.5 rounded-xl bg-elevated hover:bg-subtle text-xs font-semibold text-white transition cursor-pointer border border-subtle"
          >
            {cancelLabel || t.cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex-1 py-2.5 rounded-xl text-xs font-semibold text-white transition cursor-pointer flex items-center justify-center ${
              isDestructive
                ? 'bg-red-600 hover:bg-red-500'
                : 'bg-accent hover:bg-accent-hover text-page'
            }`}
          >
            {isLoading ? <Spinner size="sm" /> : confirmLabel || t.confirmBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
