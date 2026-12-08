import { apiFetch } from '../config/api.ts';

export interface PublicUserProfile {
  uid: string;
  username?: string;
  displayName?: string;
  avatarUrl?: string;
  bio?: string;
  level?: number;
  xp?: number;
}

export interface UserDocLiveData {
  displayName: string | null;
  photoURL: string | null;
}

export const userProfileService = {
  /**
   * لا اشتراك حي حقيقي بالباكند الجديد لتغيّرات وثيقة مستخدم فردية (لم
   * يُبنَ SSE لهذا تحديداً — نطاق ضيق جداً لتبرير قناة مخصَّصة). فحص لمرة
   * واحدة يطابق شكل الاستدعاء الأصلي حرفياً (دالة اشتراك تُرجع دالة إلغاء)،
   * فـAuthContext.tsx يعمل بلا أي تعديل إضافي على منطقه.
   */
  subscribeToUserDoc(uid: string, onUpdate: (data: UserDocLiveData) => void): () => void {
    let cancelled = false;
    apiFetch<{ profile: PublicUserProfile | null }>(`/users/${uid}`)
      .then(({ profile }) => {
        if (cancelled || !profile) return;
        onUpdate({
          displayName: profile.username || profile.displayName || null,
          photoURL: profile.avatarUrl || null,
        });
      })
      .catch((err) => {
        console.error('Error fetching user document:', err);
      });
    return () => {
      cancelled = true;
    };
  },

  async getPublicUserProfile(userId: string): Promise<PublicUserProfile | null> {
    if (!userId) return null;
    try {
      const { profile } = await apiFetch<{ profile: PublicUserProfile }>(`/users/${userId}`);
      return profile;
    } catch (err) {
      console.error('Error fetching public user profile:', err);
      return null;
    }
  },

  async getUserFollowersIds(userId: string, limitCount = 50): Promise<string[]> {
    if (!userId) return [];
    try {
      const { userIds } = await apiFetch<{ userIds: string[] }>(`/users/${userId}/followers?limit=${limitCount}`);
      return userIds;
    } catch (err) {
      console.error('Error fetching follower IDs:', err);
      return [];
    }
  },

  async getUserFollowingIds(userId: string, limitCount = 50): Promise<string[]> {
    if (!userId) return [];
    try {
      const { userIds } = await apiFetch<{ userIds: string[] }>(`/users/${userId}/following?limit=${limitCount}`);
      return userIds;
    } catch (err) {
      console.error('Error fetching following IDs:', err);
      return [];
    }
  },

  /** يطابق getPublicUserProfiles — دفعة واحدة، الباكند يحافظ على ترتيب الإدخال بنفسه الآن (لا حاجة لإعادة الترتيب هنا). */
  async getPublicUserProfiles(userIds: string[]): Promise<PublicUserProfile[]> {
    if (!userIds || userIds.length === 0) return [];
    const uniqueIds = Array.from(new Set(userIds.filter(Boolean)));
    if (uniqueIds.length === 0) return [];

    try {
      const { profiles } = await apiFetch<{ profiles: PublicUserProfile[] }>(`/users?ids=${uniqueIds.join(',')}`);
      return profiles;
    } catch (err) {
      console.error('Error batch fetching public user profiles:', err);
      return [];
    }
  },
};
