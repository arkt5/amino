import { apiFetch } from '../config/api.ts';

export interface CommunityMembershipEntity {
  communityId: string;
  role: 'owner' | 'curator' | 'member';
  joinedAt: number;
  xp: number;
  level: number;
  nickname: string | null;
  avatarUrl: string | null;
  bannerUrl: string | null;
  bio: string | null;
  popularity: number;
  followersCount: number;
  followingCount: number;
}

export interface CommunityProfileUpdates {
  nickname?: string | null;
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  bio?: string | null;
}

export const communityXpService = {
  /**
   * يطابق getCommunityMembership — يستخدم بطاقة العضوية العلنية لأي مستخدم
   * (GET /communities/:id/members/:userId/membership)، فلا فرق سواء كان
   * userId هو المستخدم الحالي أم غيره (الأصل بالفيرستور كان يقرأ نفس
   * الحقول بلا تمييز أيضاً).
   */
  async getCommunityMembership(
    userId: string,
    communityId: string
  ): Promise<CommunityMembershipEntity | null> {
    if (!userId || !communityId) return null;
    try {
      const { membership } = await apiFetch<{ membership: CommunityMembershipEntity | null }>(
        `/communities/${communityId}/members/${userId}/membership`
      );
      return membership;
    } catch (err) {
      console.error('Error fetching community membership:', err);
      return null;
    }
  },

  /**
   * يطابق updateCommunityProfile — يكتب فقط لعضوية المستخدم الموثَّق نفسه
   * (الخادم يفرض هذا عبر الجلسة، لا عبر userId المُمرَّر هنا، مطابقاً
   * لضمان "لا كتابة على مستندات الآخرين" — القيمة كانت تُقرأ من نفس
   * القاعدة بالفيرستور rules أصلاً).
   */
  async updateCommunityProfile(
    _userId: string,
    communityId: string,
    updates: CommunityProfileUpdates
  ): Promise<boolean> {
    if (!communityId) return false;
    try {
      await apiFetch(`/communities/${communityId}/profile`, { method: 'PATCH', body: updates });
      return true;
    } catch (err) {
      console.error('Error updating community profile:', err);
      return false;
    }
  },

  async followCommunityMember(
    communityId: string,
    _currentUserId: string,
    targetUserId: string
  ): Promise<boolean> {
    if (!communityId || !targetUserId) return false;
    try {
      await apiFetch(`/communities/${communityId}/members/${targetUserId}/follow`, { method: 'POST' });
      return true;
    } catch (err) {
      console.error('Error following community member:', err);
      return false;
    }
  },

  async unfollowCommunityMember(
    communityId: string,
    _currentUserId: string,
    targetUserId: string
  ): Promise<boolean> {
    if (!communityId || !targetUserId) return false;
    try {
      await apiFetch(`/communities/${communityId}/members/${targetUserId}/unfollow`, { method: 'POST' });
      return true;
    } catch (err) {
      console.error('Error unfollowing community member:', err);
      return false;
    }
  },

  async getCommunityFollowingIds(userId: string, communityId: string, limitCount?: number): Promise<string[]> {
    if (!userId || !communityId) return [];
    try {
      const qs = limitCount ? `?limit=${limitCount}` : '';
      const { userIds } = await apiFetch<{ userIds: string[] }>(
        `/communities/${communityId}/members/${userId}/following${qs}`
      );
      return userIds;
    } catch (err) {
      console.error('Error fetching community following ids:', err);
      return [];
    }
  },

  async getCommunityFollowersIds(userId: string, communityId: string, limitCount?: number): Promise<string[]> {
    if (!userId || !communityId) return [];
    try {
      const qs = limitCount ? `?limit=${limitCount}` : '';
      const { userIds } = await apiFetch<{ userIds: string[] }>(
        `/communities/${communityId}/members/${userId}/followers${qs}`
      );
      return userIds;
    } catch (err) {
      console.error('Error fetching community followers ids:', err);
      return [];
    }
  },

  async checkIsFollowingCommunityMember(
    communityId: string,
    currentUserId: string,
    targetUserId: string
  ): Promise<boolean> {
    if (!communityId || !currentUserId || !targetUserId || currentUserId === targetUserId) return false;
    try {
      const { isFollowing } = await apiFetch<{ isFollowing: boolean }>(
        `/communities/${communityId}/members/${targetUserId}/is-following`
      );
      return isFollowing;
    } catch {
      return false;
    }
  },
};
