import React from 'react';
import { useSearch } from '../hooks/useSearch.ts';
import { SearchResultCard } from './SearchResultCard.tsx';
import { SearchTab, SearchResultItem } from '../types/search.types.ts';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { EmptyState } from '../../../core/components/EmptyState.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ConfirmModal } from '../../../core/components/ConfirmModal.tsx';

interface SearchPageProps {
  onCancel?: () => void;
  onBack?: () => void;
  onSelectItem?: (item: SearchResultItem) => void;
}

export const SearchPage: React.FC<SearchPageProps> = ({ onCancel, onBack, onSelectItem }) => {
  const { t, dir } = useLocale();
  const {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    results,
    loading,
    clearSearch,
    history,
    isClearModalOpen,
    setIsClearModalOpen,
    selectHistoryItem,
    removeHistoryItem,
    clearAllHistory,
  } = useSearch('communities');

  const handleCancelClick = () => {
    if (onCancel) {
      onCancel();
    } else if (onBack) {
      onBack();
    }
  };

  const handleSelectHistoryItem = (term: string) => {
    selectHistoryItem(term);
  };

  const handleRemoveHistoryItem = (e: React.MouseEvent, term: string) => {
    e.stopPropagation();
    removeHistoryItem(term);
  };

  const handleConfirmClear = () => {
    clearAllHistory();
  };

  const tabs: { key: SearchTab; label: string }[] = [
    { key: 'communities', label: t.searchTabCommunities },
    { key: 'users', label: t.searchTabUsers },
    { key: 'chats', label: t.searchTabChats },
    { key: 'others', label: t.searchTabOthers },
  ];

  const hasTypedQuery = searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen bg-page text-white flex flex-col pb-24 select-none" dir={dir}>
      {/* Top Search Header */}
      <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md pt-3 px-4 pb-2 border-b border-subtle">
        <div className="flex items-center gap-3">
          {/* Search Input Box (Clean borderless dark pill) */}
          <div className="flex-1 h-11 bg-surface rounded-full flex items-center px-4 gap-2.5 shadow-inner transition-colors">
            {/* Search Glass Icon */}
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

            {/* Input Field */}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              maxLength={100}
              placeholder={t.searchPagePlaceholder}
              autoFocus
              className="flex-1 bg-transparent text-white text-sm placeholder-secondary outline-none min-w-0"
            />

            {/* Clear query button if query has text */}
            {searchQuery && (
              <button
                type="button"
                onClick={clearSearch}
                className="w-5 h-5 rounded-full bg-white/10 hover:bg-white/20 text-secondary hover:text-white flex items-center justify-center text-xs transition cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          {/* Cancel Button */}
          <button
            type="button"
            onClick={handleCancelClick}
            className="text-sm font-semibold text-white/90 hover:text-accent transition-colors cursor-pointer shrink-0 px-1 py-1"
          >
            {t.cancel}
          </button>
        </div>

        {/* 4 Tabs Bar (No colored underline / line indicator, pure clean tab titles) */}
        <div className="flex items-center justify-between mt-3 px-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`py-1 text-sm font-semibold transition-colors cursor-pointer flex-1 text-center ${
                  isActive ? 'text-white' : 'text-secondary hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Results Body */}
      <main className="max-w-md mx-auto w-full px-4 pt-4 flex-1 flex flex-col">
        {/* Loading Spinner */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <Spinner size="lg" />
          </div>
        ) : !hasTypedQuery ? (
          /* Recent Search History Section (Only shown when query is empty AND history has items) */
          history.length > 0 ? (
            <div className="w-full flex flex-col pt-1">
              {/* Header: Title + Clear All button */}
              <div className="flex items-center justify-between py-2.5 px-1">
                <h3 className="text-sm font-semibold text-white">
                  {t.recentSearchesTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsClearModalOpen(true)}
                  className="text-sm font-semibold text-accent hover:opacity-80 transition cursor-pointer"
                >
                  {t.clearAll}
                </button>
              </div>

              {/* History Items List */}
              <div className="flex flex-col divide-y divide-subtle mt-1">
                {history.map((term) => (
                  <div
                    key={term}
                    onClick={() => handleSelectHistoryItem(term)}
                    className="flex items-center justify-between py-3.5 px-2 hover:bg-surface/60 active:bg-surface rounded-xl transition cursor-pointer group"
                  >
                    {/* Clock Icon & Search Term */}
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <svg
                        className="w-4 h-4 text-secondary shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      <span className="text-sm text-white/90 group-hover:text-white truncate">
                        {term}
                      </span>
                    </div>

                    {/* Single Item Delete Button */}
                    <button
                      type="button"
                      onClick={(e) => handleRemoveHistoryItem(e, term)}
                      className="w-7 h-7 flex items-center justify-center text-secondary hover:text-white hover:bg-white/10 rounded-full transition cursor-pointer shrink-0 ml-2 rtl:ml-0 rtl:mr-2"
                      aria-label="Remove search item"
                    >
                      <svg
                        className="w-4 h-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Empty state when no search query and no history: clean empty container */
            <div className="flex-1" />
          )
        ) : activeTab === 'chats' || activeTab === 'others' ? (
          /* Chats / Others Tab State: "لا توجد نتائج بعد" */
          <EmptyState
            className="flex-1"
            title={t.noSearchResultsYet}
            description={t.noSearchResultsDesc}
            icon={
              <svg className="w-7 h-7 stroke-[1.8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            }
          />
        ) : results.length > 0 ? (
          /* Matching Search Results List */
          <div className="flex flex-col divide-y divide-subtle space-y-1">
            {results.map((item) => (
              <SearchResultCard
                key={`${item.type}-${item.id}`}
                item={item}
                onClick={onSelectItem}
              />
            ))}
          </div>
        ) : (
          /* No Match Found after typing */
          <EmptyState
            className="flex-1"
            title={t.noSearchResultsYet}
            description={t.tryDifferentKeywords}
            icon={
              <svg className="w-7 h-7 stroke-[1.8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            }
          />
        )}
      </main>

      {/* Clear Search History Confirmation Modal */}
      <ConfirmModal
        isOpen={isClearModalOpen}
        title={t.clearSearchHistoryConfirmTitle}
        description={t.clearSearchHistoryConfirmDesc}
        confirmLabel={t.clearAll}
        cancelLabel={t.cancel}
        isDestructive={true}
        onConfirm={handleConfirmClear}
        onClose={() => setIsClearModalOpen(false)}
      />
    </div>
  );
};
