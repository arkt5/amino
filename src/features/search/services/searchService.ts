import { apiFetch } from '../../../core/config/api.ts';
import { SearchResultItem, SearchTab } from '../types/search.types.ts';

/**
 * يطابق الأصل حرفياً — البحث نفسه (منتديات LIKE بادئة، مستخدمون LIKE بادئة
 * مزدوجة على aminoIdLower/usernameLower) نُقل بالكامل للباكند (GET /search)،
 * لا منطق مطابقة بالواجهة بعد الآن.
 */
export const searchService = {
  async searchCommunities(searchQuery: string): Promise<SearchResultItem[]> {
    return searchService.performSearch('communities', searchQuery);
  },

  async searchUsers(searchQuery: string): Promise<SearchResultItem[]> {
    return searchService.performSearch('users', searchQuery);
  },

  async performSearch(tab: SearchTab, queryText: string): Promise<SearchResultItem[]> {
    const trimmed = queryText.trim();
    if (!trimmed) return [];

    try {
      const { results } = await apiFetch<{ results: SearchResultItem[] }>(
        `/search?tab=${encodeURIComponent(tab)}&q=${encodeURIComponent(trimmed)}`
      );
      return results;
    } catch (err) {
      console.error('Error performing search:', err);
      return [];
    }
  },
};
