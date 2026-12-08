export type SettingsMenuKey = 'account' | 'wallet' | 'store' | 'settings';

export interface SettingsMenuItem {
  id: SettingsMenuKey;
  title: string;
  badge?: {
    type: 'warning' | 'coins' | 'text';
    value?: string | number;
  };
}

/**
 * Matches firestore.rules' `chatRequestAllowed()` field/values exactly —
 * `users/{uid}.chatRequestPolicy`, defaults to 'all' when unset.
 */
export type ChatRequestPolicy = 'all' | 'following' | 'off';

export interface BlockedUserItem {
  uid: string;
  displayName: string;
  avatarUrl?: string;
  handle?: string;
}

export interface UserSettingsData {
  notificationsEnabled: boolean;
  chatRequestPolicy: ChatRequestPolicy;
  blockedUsers: BlockedUserItem[];
}
