import { apiFetch } from '../config/api.ts';
import { CommunityEntity } from '../types/community.types.ts';
import { detectTextLocale } from '../utils/detectTextLocale.ts';
import { SupportedLocale } from '../i18n/translations.ts';

// In-memory cache for getAllCommunities with 60s TTL
let cachedCommunities: CommunityEntity[] | null = null;
let cacheExpiryTime = 0;
const CACHE_TTL_MS = 60 * 1000; // 60 seconds

interface CommunityApiResponse {
  id: string;
  name: string;
  nameLower: string;
  typeId: string;
  iconUrl: string;
  coverUrl: string | null;
  description: string;
  rules: string;
  membersCount: number;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
  language: string;
  locale: string;
}

/**
 * يحوّل استجابة الباكند لـCommunityEntity. bgColor/badgeColor/badgeBorder/tag
 * قيم fallback زخرفية موثَّقة (القسم ٨ من CLAUDE.md) — لا يملكها الباكند،
 * تبقى محسوبة بالواجهة تماماً كما كانت مع بيانات Firestore سابقاً.
 */
function toCommunityEntity(data: CommunityApiResponse): CommunityEntity {
  const name = data.name || '';
  const language = (data.language || detectTextLocale(name)) as SupportedLocale;
  return {
    id: data.id,
    name,
    nameLower: data.nameLower || (name ? name.toLowerCase() : ''),
    typeId: data.typeId || '',
    iconUrl: data.iconUrl || '',
    coverUrl: data.coverUrl || data.iconUrl || '',
    description: data.description || '',
    rules: data.rules || '',
    membersCount: typeof data.membersCount === 'number' ? data.membersCount : 1,
    tag: '',
    createdBy: data.createdBy || '',
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    locale: data.locale || language,
    language,
    bgColor: 'linear-gradient(180deg, #14172a 0%, #0b0e1e 100%)',
    badgeColor: '#00f0d4',
    badgeBorder: '#5eead4',
  };
}

export const globalCommunitiesService = {
  /**
   * Invalidates the in-memory communities cache immediately upon mutations
   */
  invalidateCommunitiesCache(): void {
    cachedCommunities = null;
    cacheExpiryTime = 0;
  },

  /**
   * Fetch all communities from the backend (single source of truth).
   * Ordered by creation date (newest first). Uses 60s in-memory cache
   * unless forceRefresh is true. Throws error on failure so caller can
   * handle and render ErrorState.
   */
  async getAllCommunities(forceRefresh = false): Promise<CommunityEntity[]> {
    const now = Date.now();
    if (!forceRefresh && cachedCommunities && now < cacheExpiryTime) {
      return cachedCommunities;
    }

    const { communities } = await apiFetch<{ communities: CommunityApiResponse[] }>('/communities');
    const entities = communities.map(toCommunityEntity);

    cachedCommunities = entities;
    cacheExpiryTime = now + CACHE_TTL_MS;

    return entities;
  },

  /**
   * Fetch a single community by ID. Returns null if not found, throws on
   * network/server failure.
   */
  async getCommunityById(id: string): Promise<CommunityEntity | null> {
    if (!id) return null;
    try {
      const { community } = await apiFetch<{ community: CommunityApiResponse }>(`/communities/${id}`);
      return toCommunityEntity(community);
    } catch (error) {
      const err = error as { code?: string };
      if (err.code === 'communities/not-found') return null;
      throw error;
    }
  },

  /** بحث بادئة حقيقي بالباكند (LIKE) — يستبدل خدعة  الخاصة بفيرستور. */
  async searchCommunities(queryText: string): Promise<CommunityEntity[]> {
    const clean = queryText.trim().toLowerCase();
    if (!clean) return [];

    const { communities } = await apiFetch<{ communities: CommunityApiResponse[] }>(
      `/communities/search?q=${encodeURIComponent(clean)}`
    );
    return communities.map(toCommunityEntity);
  },

  /**
   * لا قناة SSE عامة لكل المنتديات (نطاق واسع جداً، يخالف القسم رقم ٥:
   * "لا تفتح مستمعاً لما يكفيه جلب لمرة واحدة"). فحص لمرة واحدة يطابق شكل
   * الاستدعاء الأصلي (يُرجع دالة إلغاء) — لا تحديث حي لاحق.
   */
  listenToAllCommunities(
    onUpdate: (communities: CommunityEntity[]) => void,
    onError?: (error: Error) => void
  ): () => void {
    let cancelled = false;
    globalCommunitiesService
      .getAllCommunities(true)
      .then((entities) => {
        if (!cancelled) onUpdate(entities);
      })
      .catch((error: Error) => {
        console.error('Error listening to all communities:', error);
        if (!cancelled && onError) onError(error);
      });
    return () => {
      cancelled = true;
    };
  },
};
