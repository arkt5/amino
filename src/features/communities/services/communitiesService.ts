import { apiFetch } from '../../../core/config/api.ts';
import { subscribeSSE } from '../../../core/config/sse.ts';
import { CommunityEntity } from '../../../core/types/community.types.ts';
import { CreateCommunityInput } from '../types/communities.types.ts';
import { globalCommunitiesService } from '../../../core/services/globalCommunitiesService.ts';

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

interface MyCommunityEntryApiResponse {
  community: CommunityApiResponse;
  role: 'owner' | 'curator' | 'member';
}

/** يطابق نفس قيم fallback الزخرفية الموثَّقة بـglobalCommunitiesService.ts. */
function toCommunityEntity(data: CommunityApiResponse): CommunityEntity {
  const name = data.name || '';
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
    locale: data.locale,
    language: data.language as CommunityEntity['language'],
    bgColor: 'linear-gradient(180deg, #14172a 0%, #0b0e1e 100%)',
    badgeColor: '#00f0d4',
    badgeBorder: '#5eead4',
  };
}

export const communitiesService = {
  /**
   * Retrieves the list of suggested/public communities from the backend
   */
  async getSuggestedCommunities(): Promise<CommunityEntity[]> {
    return globalCommunitiesService.getAllCommunities();
  },

  /** يطابق createCommunity — إنشاء المنتدى + عضوية المالك + دوره بمعاملة واحدة بالخادم. */
  async createCommunity(_userId: string, input: CreateCommunityInput): Promise<CommunityEntity> {
    const { community } = await apiFetch<{ community: CommunityApiResponse }>('/communities', {
      method: 'POST',
      body: input,
    });
    globalCommunitiesService.invalidateCommunitiesCache();
    return toCommunityEntity(community);
  },

  /** يطابق joinCommunity — idempotent بالخادم. */
  async joinCommunity(_userId: string, community: CommunityEntity): Promise<boolean> {
    if (!community.id) return false;
    try {
      await apiFetch(`/communities/${community.id}/join`, { method: 'POST' });
      globalCommunitiesService.invalidateCommunitiesCache();
      return true;
    } catch (err) {
      console.error('Error joining community:', err);
      return false;
    }
  },

  /** يطابق leaveCommunity — idempotent بالخادم. */
  async leaveCommunity(_userId: string, communityId: string): Promise<boolean> {
    if (!communityId) return false;
    try {
      await apiFetch(`/communities/${communityId}/leave`, { method: 'POST' });
      globalCommunitiesService.invalidateCommunitiesCache();
      return true;
    } catch (err) {
      console.error('Error leaving community:', err);
      return false;
    }
  },

  /**
   * يطابق listenToUserMemberships — يستبدل onSnapshot على مجموعة عضويات
   * فرعية بمستمع SSE واحد لقناة "تغيّر شيء" (§٥: أقل عدد ممكن من
   * الاشتراكات اللحظية)، يُعاد جلب REST عند كل حدث.
   */
  listenToUserMemberships(userId: string, onUpdate: (communityIds: Set<string>) => void): () => void {
    if (!userId) {
      onUpdate(new Set());
      return () => {};
    }

    const emit = (entries: MyCommunityEntryApiResponse[]) => {
      onUpdate(new Set(entries.map((e) => e.community.id)));
    };

    const fetchAndEmit = () => {
      apiFetch<{ communities: MyCommunityEntryApiResponse[] }>('/me/communities')
        .then((res) => emit(res.communities))
        .catch((err) => {
          console.error('Error refetching user memberships:', err);
          onUpdate(new Set());
        });
    };

    return subscribeSSE(
      '/me/communities/stream',
      ['initial', 'communities:changed'],
      (eventName, data) => {
        if (eventName === 'initial') {
          emit(data as MyCommunityEntryApiResponse[]);
        } else {
          fetchAndEmit();
        }
      },
      (err) => {
        console.error('Error listening to user memberships:', err);
        onUpdate(new Set());
      }
    );
  },

  /**
   * يطابق listenToUserCommunities — نفس قناة SSE أعلاه، الحمولة الكاملة
   * (community + role) تصل مباشرة بحدث initial/إعادة الجلب، بلا حاجة لدفعات
   * documentId() in المنفصلة التي كانت لازمة بالفيرستور.
   */
  listenToUserCommunities(userId: string, onUpdate: (communities: CommunityEntity[]) => void): () => void {
    if (!userId) {
      onUpdate([]);
      return () => {};
    }

    const emit = (entries: MyCommunityEntryApiResponse[]) => {
      onUpdate(entries.map((e) => toCommunityEntity(e.community)));
    };

    const fetchAndEmit = () => {
      apiFetch<{ communities: MyCommunityEntryApiResponse[] }>('/me/communities')
        .then((res) => emit(res.communities))
        .catch((err) => {
          console.error('Error resolving user communities:', err);
          onUpdate([]);
        });
    };

    return subscribeSSE(
      '/me/communities/stream',
      ['initial', 'communities:changed'],
      (eventName, data) => {
        if (eventName === 'initial') {
          emit(data as MyCommunityEntryApiResponse[]);
        } else {
          fetchAndEmit();
        }
      },
      (err) => {
        console.error('Error listening to user communities snapshot:', err);
        onUpdate([]);
      }
    );
  },
};
