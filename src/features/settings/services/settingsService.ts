import { apiFetch } from '../../../core/config/api.ts';
import { UserSettingsData, BlockedUserItem, ChatRequestPolicy } from '../types/settings.types.ts';

export const settingsService = {
  /** يطابق getUserSettings — الخادم يضمن وجود المستخدم دائماً (لا حالة "مستند غائب"). */
  async getUserSettings(_userId: string): Promise<UserSettingsData> {
    const { settings } = await apiFetch<{ settings: UserSettingsData }>('/me/settings');
    return settings;
  },

  async updateNotifications(_userId: string, enabled: boolean): Promise<void> {
    await apiFetch('/me/settings/notifications', { method: 'PATCH', body: { enabled } });
  },

  /** يطابق updateChatPermission — نفس الحقل الذي تقرأه دردشة خاصة جديدة عند الإنشاء. */
  async updateChatPermission(_userId: string, policy: ChatRequestPolicy): Promise<void> {
    await apiFetch('/me/settings/chat-permission', { method: 'PATCH', body: { policy } });
  },

  /** يطابق unblockUser — إزالة بمطابقة uid فقط (لا حاجة لكامل الكائن كما كان arrayRemove يتطلب). */
  async unblockUser(_userId: string, userToUnblock: BlockedUserItem): Promise<void> {
    await apiFetch(`/me/settings/blocked-users/${userToUnblock.uid}`, { method: 'DELETE' });
  },
};
