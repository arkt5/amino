import { SearchTab } from '../types/search.types.ts';

const STORAGE_KEY_PREFIX = 'amino_search_history_';
const MAX_HISTORY = 15;

/**
 * Each search tab owns a fully independent history entry in localStorage.
 * A separate key per tab (instead of one shared JSON object keyed by tab) keeps
 * every operation a single read/write of a plain string array, so the existing
 * corruption handling stays unchanged and clearing one tab never rewrites the others.
 */
const storageKey = (tab: SearchTab): string => `${STORAGE_KEY_PREFIX}${tab}`;

export const searchHistoryService = {
  /**
   * Retrieves the search history of a single tab from localStorage.
   * Gracefully handles corrupted data, non-array items, or parsing errors.
   */
  getHistory(tab: SearchTab): string[] {
    const key = storageKey(tab);
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        localStorage.removeItem(key);
        return [];
      }
      // Ensure all items are non-empty valid strings
      const valid = parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
      return valid.slice(0, MAX_HISTORY);
    } catch (err) {
      console.warn('[searchHistoryService] Corrupted localStorage, resetting history:', err);
      try {
        localStorage.removeItem(key);
      } catch {
        // Ignore storage access errors
      }
      return [];
    }
  },

  /**
   * Adds a search term to the top of the given tab's history.
   * Trims whitespace, removes duplicates, and caps at MAX_HISTORY.
   */
  addSearchTerm(tab: SearchTab, term: string): string[] {
    const trimmed = term.trim();
    if (!trimmed) return this.getHistory(tab);

    try {
      const current = this.getHistory(tab);
      const filtered = current.filter((item) => item.toLowerCase() !== trimmed.toLowerCase());
      const updated = [trimmed, ...filtered].slice(0, MAX_HISTORY);
      localStorage.setItem(storageKey(tab), JSON.stringify(updated));
      return updated;
    } catch (err) {
      console.warn('[searchHistoryService] Failed to save search history:', err);
      return [];
    }
  },

  /**
   * Removes an individual search term from the given tab's history.
   */
  removeSearchTerm(tab: SearchTab, term: string): string[] {
    try {
      const current = this.getHistory(tab);
      const updated = current.filter((item) => item !== term);
      localStorage.setItem(storageKey(tab), JSON.stringify(updated));
      return updated;
    } catch (err) {
      console.warn('[searchHistoryService] Failed to remove search term:', err);
      return [];
    }
  },

  /**
   * Clears the entire search history of a single tab, leaving other tabs untouched.
   */
  clearHistory(tab: SearchTab): void {
    try {
      localStorage.removeItem(storageKey(tab));
    } catch (err) {
      console.warn('[searchHistoryService] Failed to clear search history:', err);
    }
  },
};
