import { useState, useEffect, useRef, useCallback } from 'react';
import { searchService } from '../services/searchService.ts';
import { searchHistoryService } from '../services/searchHistoryService.ts';
import { SearchResultItem, SearchTab } from '../types/search.types.ts';

export const useSearch = (initialTab: SearchTab = 'communities') => {
  const isMountedRef = useRef<boolean>(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [activeTab, setActiveTab] = useState<SearchTab>(initialTab);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  // Search history state managed inside the hook — scoped to the active tab
  const [history, setHistory] = useState<string[]>(() => searchHistoryService.getHistory(initialTab));
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);

  // Mirrors activeTab for the debounced callback, which must know which tab is displayed
  // *at fire time* before pushing its result into the rendered history list
  const activeTabRef = useRef<SearchTab>(initialTab);

  // Each tab owns an independent history, so reload it whenever the active tab changes
  useEffect(() => {
    activeTabRef.current = activeTab;
    setHistory(searchHistoryService.getHistory(activeTab));
  }, [activeTab]);

  useEffect(() => {
    const executeSearch = async () => {
      if (isMountedRef.current) setLoading(true);
      try {
        const data = await searchService.performSearch(activeTab, searchQuery);
        if (isMountedRef.current) {
          setResults(data);
        }
      } catch (err) {
        console.error('Failed to execute search:', err);
        if (isMountedRef.current) {
          setResults([]);
        }
      } finally {
        if (isMountedRef.current) {
          setLoading(false);
        }
      }
    };

    // Small debounce for smoother typing experience
    const timer = setTimeout(() => {
      executeSearch();
    }, 200);

    return () => {
      clearTimeout(timer);
    };
  }, [activeTab, searchQuery]);

  // Sync search query typing with the search history of the tab the term was typed in.
  // activeTab is captured here on purpose and deliberately kept OUT of the dependencies:
  // the query box is shared across tabs, so if it were a dependency, switching tabs mid-debounce
  // would cancel the pending timer of the tab the term was actually typed in and re-record that
  // same term under the newly opened tab instead — attributing a search to a tab the user never
  // typed it in. Keeping the timer bound to the captured tab records it where it belongs.
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed) {
      const tabAtTypingTime = activeTab;
      const timer = setTimeout(() => {
        const updated = searchHistoryService.addSearchTerm(tabAtTypingTime, trimmed);
        if (isMountedRef.current && tabAtTypingTime === activeTabRef.current) {
          setHistory(updated);
        }
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [searchQuery]);

  const selectHistoryItem = useCallback((term: string) => {
    setSearchQuery(term);
    const updated = searchHistoryService.addSearchTerm(activeTab, term);
    if (isMountedRef.current) {
      setHistory(updated);
    }
  }, [activeTab]);

  const removeHistoryItem = useCallback((term: string) => {
    const updated = searchHistoryService.removeSearchTerm(activeTab, term);
    if (isMountedRef.current) {
      setHistory(updated);
    }
  }, [activeTab]);

  const clearAllHistory = useCallback(() => {
    searchHistoryService.clearHistory(activeTab);
    if (isMountedRef.current) {
      setHistory([]);
      setIsClearModalOpen(false);
    }
  }, [activeTab]);

  return {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    results,
    loading,
    clearSearch: () => setSearchQuery(''),
    history,
    isClearModalOpen,
    setIsClearModalOpen,
    selectHistoryItem,
    removeHistoryItem,
    clearAllHistory,
  };
};
