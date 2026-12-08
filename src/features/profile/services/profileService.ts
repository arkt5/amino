import { apiFetch } from '../../../core/config/api.ts';
import { UserProfileData } from '../types/profile.types.ts';

export const profileService = {
  async isAminoIdTaken(aminoId: string, _excludeUserId?: string): Promise<boolean> {
    try {
      const { taken } = await apiFetch<{ taken: boolean }>(`/me/profile/amino-id-available?aminoId=${encodeURIComponent(aminoId)}`);
      return taken;
    } catch (error) {
      console.error('Error checking aminoId uniqueness:', error);
      return false;
    }
  },

  /**
   * يطابق getUserProfile — بخلاف الأصل، لا حاجة لـdefaultName (fetch-or-create
   * لم يعد سيناريو ممكناً، التسجيل بالباكند الجديد ينشئ الصف دائماً).
   */
  async getUserProfile(userId: string, _defaultName?: string): Promise<UserProfileData | null> {
    if (!userId) return null;
    try {
      const { profile } = await apiFetch<{ profile: UserProfileData | null }>('/me/profile');
      return profile;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }
  },

  async updateProfile(
    _userId: string,
    updates: Partial<Omit<UserProfileData, 'id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<{ success: boolean; error?: 'TAKEN' | 'INVALID' | 'UNKNOWN' }> {
    try {
      await apiFetch('/me/profile', { method: 'PATCH', body: updates });
      return { success: true };
    } catch (error) {
      const err = error as { code?: string };
      if (err.code === 'profile/amino-id-taken') return { success: false, error: 'TAKEN' };
      if (err.code === 'profile/invalid-amino-id') return { success: false, error: 'INVALID' };
      console.error('Error updating profile:', error);
      return { success: false, error: 'UNKNOWN' };
    }
  },

  async followUser(_currentUserId: string, targetUserId: string): Promise<boolean> {
    try {
      await apiFetch(`/users/${targetUserId}/follow`, { method: 'POST' });
      return true;
    } catch (err) {
      console.error('Error following user:', err);
      return false;
    }
  },

  async unfollowUser(_currentUserId: string, targetUserId: string): Promise<boolean> {
    try {
      await apiFetch(`/users/${targetUserId}/unfollow`, { method: 'POST' });
      return true;
    } catch (err) {
      console.error('Error unfollowing user:', err);
      return false;
    }
  },

  async checkIfFollowing(currentUserId: string, targetUserId: string): Promise<boolean> {
    if (!currentUserId || !targetUserId || currentUserId === targetUserId) return false;
    try {
      const { isFollowing } = await apiFetch<{ isFollowing: boolean }>(`/users/${targetUserId}/is-following`);
      return isFollowing;
    } catch {
      return false;
    }
  },

  /**
   * لا قناة SSE مخصَّصة لعلاقة متابعة مفردة (نطاق ضيق جداً). فحص لمرة واحدة
   * يطابق شكل الاستدعاء الأصلي (دالة اشتراك تُرجع دالة إلغاء) — الهوك
   * المستهلك (useFollowStatus) يعمل بلا أي تعديل، فقط بلا تحديث حي لاحق.
   */
  listenToIsFollowing(currentUserId: string, targetUserId: string, onUpdate: (isFollowing: boolean) => void): () => void {
    if (!currentUserId || !targetUserId || currentUserId === targetUserId) {
      onUpdate(false);
      return () => {};
    }
    let cancelled = false;
    profileService.checkIfFollowing(currentUserId, targetUserId).then((isFollowing) => {
      if (!cancelled) onUpdate(isFollowing);
    });
    return () => {
      cancelled = true;
    };
  },
};
