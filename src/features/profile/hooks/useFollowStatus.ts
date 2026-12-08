import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { profileService } from '../services/profileService.ts';

export const useFollowStatus = (targetUserId?: string, isOwnProfile: boolean = false) => {
  const { user } = useAuthContext();
  const isMountedRef = useRef<boolean>(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [isFollowing, setIsFollowing] = useState<boolean>(false);
  const [followLoading, setFollowLoading] = useState<boolean>(false);

  useEffect(() => {
    if (isOwnProfile || !user?.uid || !targetUserId) {
      if (isMountedRef.current) {
        setIsFollowing(false);
      }
      return;
    }

    const unsubscribe = profileService.listenToIsFollowing(user.uid, targetUserId, (following) => {
      if (isMountedRef.current) {
        setIsFollowing(following);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [isOwnProfile, user?.uid, targetUserId]);

  const toggleFollow = useCallback(async () => {
    if (!user?.uid || followLoading || isOwnProfile || !targetUserId) return;

    if (isMountedRef.current) setFollowLoading(true);
    try {
      if (isFollowing) {
        await profileService.unfollowUser(user.uid, targetUserId);
      } else {
        await profileService.followUser(user.uid, targetUserId);
      }
    } catch (err) {
      console.error('Error toggling follow:', err);
    } finally {
      if (isMountedRef.current) {
        setFollowLoading(false);
      }
    }
  }, [user?.uid, followLoading, isOwnProfile, targetUserId, isFollowing]);

  return {
    isFollowing,
    followLoading,
    toggleFollow,
  };
};
