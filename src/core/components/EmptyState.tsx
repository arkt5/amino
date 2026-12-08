import React from 'react';
import { useLocale } from '../context/LocaleContext.tsx';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
  className = '',
}) => {
  const { t } = useLocale();

  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-12 px-4 ${className}`}
    >
      <div className="w-16 h-16 rounded-xl bg-surface border border-subtle flex items-center justify-center text-secondary mb-4 shadow-lg">
        {icon || (
          <svg
            className="w-8 h-8 stroke-[1.8]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="8" y1="12" x2="16" y2="12" />
          </svg>
        )}
      </div>

      <h3 className="text-sm font-semibold text-white mb-1">
        {title || t.noDataYet}
      </h3>

      {description && (
        <p className="text-xs text-secondary max-w-xs leading-relaxed mb-4">
          {description}
        </p>
      )}

      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-page text-xs font-semibold transition shadow-md cursor-pointer"
        >
          {action.label}
        </button>
      )}
    </div>
  );
};
