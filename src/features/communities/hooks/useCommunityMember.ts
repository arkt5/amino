import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import {
  communityXpService,
  CommunityMembershipEntity,
} from '../../../core/services/communityXpService.ts';
import {
  userProfileService,
  PublicUserProfile,
} from '../../../core/services/userProfileService.ts';

export const useCommunityMember = (communityId?: string, userId?: string) => {
  const { user } = useAuthContext();
  const { t } = useLocale();

  const isMountedRef = useRef<boolean>(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [membership, setMembership] = useState<CommunityMembershipEntity | null>(null);
  const [publicUser, setPublicUser] = useState<PublicUserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const isCurrentUser = Boolean(user?.uid && user.uid === userId);

  const loadData = useCallback(async () => {
    if (!communityId || !userId) {
      if (isMountedRef.current) {
        setLoading(false);
      }
      return;
    }

    if (isMountedRef.current) {
      setLoading(true);
      setError(null);
    }

    try {
      const [membershipData, publicUserData, followingStatus] = await Promise.all([
        communityXpService.getCommunityMembership(userId, communityId),
        userProfileService.getPublicUserProfile(userId),
        user?.uid && user.uid !== userId
          ? communityXpService.checkIsFollowingCommunityMember(communityId, user.uid, userId)
          : Promise.resolve(false),
      ]);

      if (isMountedRef.current) {
        setMembership(membershipData);
        setPublicUser(publicUserData);
        setIsFollowing(followingStatus);
      }
    } catch (err) {
      console.error('Failed to load community member profile:', err);
      if (isMountedRef.current) {
        setError(t.errorOccurred);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [communityId, userId, user?.uid, t.errorOccurred]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleFollow = useCallback(async () => {
    if (!communityId || !userId || !user?.uid || isCurrentUser || followLoading) return;

    const wasFollowing = isFollowing;
    setFollowLoading(true);
    // Optimistic update
    setIsFollowing(!wasFollowing);
    setMembership((prev) =>
      prev
        ? {
            ...prev,
            followersCount: Math.max(0, prev.followersCount + (wasFollowing ? -1 : 1)),
          }
        : prev
    );

    try {
      const ok = wasFollowing
        ? await communityXpService.unfollowCommunityMember(communityId, user.uid, userId)
        : await communityXpService.followCommunityMember(communityId, user.uid, userId);

      if (!ok && isMountedRef.current) {
        // Revert on failure
        setIsFollowing(wasFollowing);
        setMembership((prev) =>
          prev
            ? {
                ...prev,
                followersCount: Math.max(0, prev.followersCount + (wasFollowing ? 1 : -1)),
              }
            : prev
        );
      }
    } catch (err) {
      console.error('Failed to toggle community follow:', err);
      if (isMountedRef.current) {
        setIsFollowing(wasFollowing);
        setMembership((prev) =>
          prev
            ? {
                ...prev,
                followersCount: Math.max(0, prev.followersCount + (wasFollowing ? 1 : -1)),
              }
            : prev
        );
      }
    } finally {
      if (isMountedRef.current) setFollowLoading(false);
    }
  }, [communityId, userId, user?.uid, isCurrentUser, followLoading, isFollowing]);

  return {
    membership,
    publicUser,
    loading,
    error,
    refetch: loadData,
    isFollowing,
    followLoading,
    toggleFollow,
  };
};
