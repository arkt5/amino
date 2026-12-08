import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { settingsService } from '../services/settingsService.ts';
import { UserSettingsData, BlockedUserItem, ChatRequestPolicy } from '../types/settings.types.ts';

export const useUserSettings = () => {
  const { user } = useAuthContext();
  const [settings, setSettings] = useState<UserSettingsData>({
    notificationsEnabled: true,
    chatRequestPolicy: 'all',
    blockedUsers: [],
  });
  const [loading, setLoading] = useState(true);
  const [updatingNotifications, setUpdatingNotifications] = useState(false);
  const [updatingChatPerm, setUpdatingChatPerm] = useState(false);

  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const fetchSettings = useCallback(async () => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const data = await settingsService.getUserSettings(user.uid);
      if (isMountedRef.current) setSettings(data);
    } catch (err) {
      console.error('Error fetching user settings:', err);
    } finally {
      if (isMountedRef.current) setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const toggleNotifications = async () => {
    if (!user?.uid) return;
    const newValue = !settings.notificationsEnabled;
    // Optimistic UI update
    setSettings((prev) => ({ ...prev, notificationsEnabled: newValue }));
    try {
      setUpdatingNotifications(true);
      await settingsService.updateNotifications(user.uid, newValue);
    } catch (err) {
      console.error('Failed to update notifications:', err);
      // Revert on failure
      if (isMountedRef.current) setSettings((prev) => ({ ...prev, notificationsEnabled: !newValue }));
    } finally {
      if (isMountedRef.current) setUpdatingNotifications(false);
    }
  };

  const setChatPermission = async (policy: ChatRequestPolicy) => {
    if (!user?.uid) return;
    const prevValue = settings.chatRequestPolicy;
    setSettings((prev) => ({ ...prev, chatRequestPolicy: policy }));
    try {
      setUpdatingChatPerm(true);
      await settingsService.updateChatPermission(user.uid, policy);
    } catch (err) {
      console.error('Failed to update chat permission:', err);
      if (isMountedRef.current) setSettings((prev) => ({ ...prev, chatRequestPolicy: prevValue }));
    } finally {
      if (isMountedRef.current) setUpdatingChatPerm(false);
    }
  };

  const unblockUser = async (userToUnblock: BlockedUserItem) => {
    if (!user?.uid) return;
    const prevBlocked = [...settings.blockedUsers];
    setSettings((prev) => ({
      ...prev,
      blockedUsers: prev.blockedUsers.filter((u) => u.uid !== userToUnblock.uid),
    }));
    try {
      await settingsService.unblockUser(user.uid, userToUnblock);
    } catch (err) {
      console.error('Failed to unblock user:', err);
      if (isMountedRef.current) setSettings((prev) => ({ ...prev, blockedUsers: prevBlocked }));
    }
  };

  return {
    settings,
    loading,
    updatingNotifications,
    updatingChatPerm,
    toggleNotifications,
    setChatPermission,
    unblockUser,
    refreshSettings: fetchSettings,
  };
};
