import React from 'react';
import { useLocale } from '../context/LocaleContext.tsx';
import { useAuthContext } from '../context/AuthContext.tsx';

interface AppHeaderProps {
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  onOpenLanguageModal: () => void;
  onOpenProfile?: () => void;
  onOpenSearch?: () => void;
  onOpenStore?: () => void;
  selectedTypeLabel?: string;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  searchQuery = '',
  onOpenLanguageModal,
  onOpenProfile,
  onOpenSearch,
  selectedTypeLabel,
}) => {
  const { t, localeLabel } = useLocale();
  const { user } = useAuthContext();

  return (
    <header className="sticky top-0 z-30 bg-page/90 backdrop-blur-md pt-4 pb-3 px-4 flex items-center gap-3">
      {/* Profile Avatar / Store Button */}
      <button
        type="button"
        onClick={onOpenProfile}
        className="w-10 h-10 rounded-full p-0.5 bg-gradient-to-tr from-accent to-badge-blue flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer shrink-0 shadow-md"
        aria-label="User Profile"
      >
        <div className="w-full h-full rounded-full overflow-hidden bg-surface flex items-center justify-center">
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || 'Profile'}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-white text-sm font-semibold">
              {(user?.displayName || user?.email || 'U')[0].toUpperCase()}
            </div>
          )}
        </div>
      </button>

      {/* Integrated Search Bar with Language Dropdown Button */}
      <div
        onClick={onOpenSearch}
        className="flex-1 h-11 bg-surface border border-subtle rounded-xl flex items-center px-3 gap-2 overflow-hidden shadow-inner transition cursor-pointer"
      >
        {/* Search Icon */}
        <svg
          className="w-4 h-4 text-secondary shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>

        {/* Pseudo Input placeholder */}
        <div className="flex-1 text-sm text-secondary truncate">
          {searchQuery || t.searchPlaceholder}
        </div>

        {/* Language Selector Trigger */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenLanguageModal();
          }}
          className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-elevated hover:bg-subtle text-white text-xs font-semibold transition cursor-pointer shrink-0 border border-subtle"
        >
          <span>{selectedTypeLabel || localeLabel}</span>
          <svg
            className="w-3 h-3 text-accent"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      </div>

      {/* Right Notifications Bell Icon */}
      <button
        type="button"
        className="w-10 h-10 flex items-center justify-center text-white/90 hover:text-white rounded-full hover:bg-white/5 transition cursor-pointer shrink-0"
        aria-label="Notifications"
      >
        <svg
          className="w-6 h-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
      </button>
    </header>
  );
};
