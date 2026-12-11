import { eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { users, type BlockedUserItemColumn } from '../../db/schema/users.js';
import { forbidden } from '../../lib/errors.js';

export interface UserSettingsData {
  notificationsEnabled: boolean;
  chatRequestPolicy: 'all' | 'following' | 'off';
  blockedUsers: BlockedUserItemColumn[];
}

/** يطابق settingsService.getUserSettings. */
export async function getUserSettings(userId: string): Promise<UserSettingsData> {
  const [row] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!row) {
    throw forbidden('settings/user-not-found', 'User not found');
  }
  return {
    notificationsEnabled: row.notificationsEnabled,
    chatRequestPolicy: row.chatRequestPolicy,
    blockedUsers: row.blockedUsers,
  };
}

export async function updateNotifications(userId: string, enabled: boolean): Promise<void> {
  await db.update(users).set({ notificationsEnabled: enabled }).where(eq(users.id, userId));
}

/** يطابق settingsService.updateChatPermission — نفس الحقل الذي تستهلكه إنشاء الدردشة الخاصة (الدفعة ٧د). */
export async function updateChatPermission(userId: string, policy: 'all' | 'following' | 'off'): Promise<void> {
  await db.update(users).set({ chatRequestPolicy: policy }).where(eq(users.id, userId));
}

/** يطابق settingsService.unblockUser — إزالة بمطابقة uid من مصفوفة JSONB. */
export async function unblockUser(userId: string, targetUid: string): Promise<void> {
  const [row] = await db.select({ blockedUsers: users.blockedUsers }).from(users).where(eq(users.id, userId)).limit(1);
  if (!row) {
    throw forbidden('settings/user-not-found', 'User not found');
  }
  const updated = row.blockedUsers.filter((u) => u.uid !== targetUid);
  await db.update(users).set({ blockedUsers: updated }).where(eq(users.id, userId));
}
