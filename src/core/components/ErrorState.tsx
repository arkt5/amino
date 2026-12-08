import React from 'react';
import { useLocale } from '../context/LocaleContext.tsx';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  message,
  onRetry,
  className = '',
}) => {
  const { t } = useLocale();

  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-6 bg-surface/80 border border-subtle rounded-xl ${className}`}
    >
      <div className="w-12 h-12 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 flex items-center justify-center mb-3">
        <svg
          className="w-6 h-6 stroke-[2]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>

      <p className="text-sm font-semibold text-white mb-1">
        {message || t.errorOccurred}
      </p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 px-4 py-2 rounded-xl bg-elevated hover:bg-subtle text-xs font-semibold text-accent border border-subtle hover:border-accent transition cursor-pointer flex items-center gap-1.5 shadow-md"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
          <span>{t.retryBtn}</span>
        </button>
      )}
    </div>
  );
};
