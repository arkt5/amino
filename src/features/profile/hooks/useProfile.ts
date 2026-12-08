import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { profileService } from '../services/profileService.ts';
import { UserProfileData } from '../types/profile.types.ts';
import { xpService } from '../../../core/services/xpService.ts';
import { useToast } from '../../../core/context/ToastContext.tsx';

export const useProfile = (targetUserId?: string) => {
  const { user } = useAuthContext();

  const isMountedRef = useRef<boolean>(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // If targetUserId is provided, we fetch that user's profile, otherwise current user's profile
  const effectiveUid = targetUserId || user?.uid;
  const isOwnProfile = !targetUserId || (user?.uid !== undefined && targetUserId === user.uid);

  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    if (!effectiveUid) {
      if (isMountedRef.current) setLoading(false);
      return;
    }

    try {
      if (isMountedRef.current) {
        setLoading(true);
        setError(null);
      }

      // Check for daily login XP if it's the current user's own profile
      if (isOwnProfile && user?.uid) {
        await xpService.checkDailyLoginXP(user.uid);
      }

      const data = await profileService.getUserProfile(
        effectiveUid,
        isOwnProfile ? (user?.displayName || user?.email || undefined) : undefined
      );
      if (isMountedRef.current) {
        setProfile(data);
      }
    } catch (err: unknown) {
      console.error('Error fetching profile:', err);
      if (isMountedRef.current) {
        setError(err instanceof Error ? err.message : 'Failed to load profile');
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [effectiveUid, isOwnProfile, user?.uid, user?.displayName, user?.email]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateBio = async (newBio: string) => {
    if (!user?.uid || !isOwnProfile) return;
    try {
      await profileService.updateProfile(user.uid, { bio: newBio });
      if (isMountedRef.current) {
        setProfile((prev) => (prev ? { ...prev, bio: newBio } : null));
      }
    } catch (err: unknown) {
      console.error('Failed to update bio:', err);
      throw err;
    }
  };

  const updateAvatar = async (avatarUrl: string) => {
    if (!user?.uid || !isOwnProfile) return;
    try {
      await profileService.updateProfile(user.uid, { avatarUrl });
      if (isMountedRef.current) {
        setProfile((prev) => (prev ? { ...prev, avatarUrl } : null));
      }
    } catch (err: unknown) {
      console.error('Failed to update avatar:', err);
      throw err;
    }
  };

  const updateProfileFields = async (fields: Partial<UserProfileData>) => {
    if (!user?.uid || !isOwnProfile) return;
    try {
      await profileService.updateProfile(user.uid, fields);
      if (isMountedRef.current) {
        setProfile((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            ...fields,
          };
        });
      }
    } catch (err: unknown) {
      console.error('Failed to update profile fields:', err);
      throw err;
    }
  };

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isShareSheetOpen, setIsShareSheetOpen] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const { showToast } = useToast();

  const saveAvatar = async (photoURL: string, successMsg: string) => {
    try {
      if (isMountedRef.current) setUploadingAvatar(true);
      await updateAvatar(photoURL);
      showToast(successMsg, 'success');
    } finally {
      if (isMountedRef.current) {
        setUploadingAvatar(false);
      }
    }
  };

  const setAvatarError = (msg: string) => {
    showToast(msg, 'error');
  };

  return {
    profile,
    loading,
    error,
    isOwnProfile,
    refetch: fetchProfile,
    updateBio,
    updateAvatar,
    updateProfileFields,
    isEditingProfile,
    setIsEditingProfile,
    isAccountMenuOpen,
    setIsAccountMenuOpen,
    isShareSheetOpen,
    setIsShareSheetOpen,
    uploadingAvatar,
    setUploadingAvatar,
    saveAvatar,
    setAvatarError,
  };
};
