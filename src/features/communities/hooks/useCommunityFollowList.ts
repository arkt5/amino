import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { communityXpService } from '../../../core/services/communityXpService.ts';
import { PublicUserProfile } from '../../../core/services/userProfileService.ts';
import { useProfilesMap } from '../../../core/hooks/useProfilesMap.ts';

/**
 * Community-scoped counterpart of the global useFollowList — same shape and
 * same 50-item cap, but reading a member's communityFollowers/
 * communityFollowing subcollection instead of the global one.
 */
export const useCommunityFollowList = (
  communityId?: string,
  targetUserId?: string,
  type: 'followers' | 'following' = 'followers'
) => {
  const { t } = useLocale();
  const isMountedRef = useRef<boolean>(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [ids, setIds] = useState<string[]>([]);
  const [idsLoading, setIdsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchIds = useCallback(async () => {
    if (!communityId || !targetUserId) {
      if (isMountedRef.current) {
        setIds([]);
        setIdsLoading(false);
      }
      return;
    }

    if (isMountedRef.current) {
      setIdsLoading(true);
      setError(null);
    }

    try {
      const fetchedIds =
        type === 'followers'
          ? await communityXpService.getCommunityFollowersIds(targetUserId, communityId, 50)
          : await communityXpService.getCommunityFollowingIds(targetUserId, communityId, 50);

      if (isMountedRef.current) {
        setIds(fetchedIds);
      }
    } catch (err) {
      console.error(`[useCommunityFollowList] Error fetching ${type}:`, err);
      if (isMountedRef.current) {
        setError(t.errorOccurred);
      }
    } finally {
      if (isMountedRef.current) {
        setIdsLoading(false);
      }
    }
  }, [communityId, targetUserId, type, t.errorOccurred]);

  useEffect(() => {
    fetchIds();
  }, [fetchIds]);

  // Batched, dedup'd profile fetching for the id list above.
  const { profiles: profilesRecord, loading: profilesLoading } = useProfilesMap(ids);

  const users = useMemo(
    () => ids.map((id) => profilesRecord[id]).filter((p): p is PublicUserProfile => Boolean(p)),
    [ids, profilesRecord]
  );

  const loading = idsLoading || (ids.length > 0 && profilesLoading);

  return {
    users,
    loading,
    error,
    refetch: fetchIds,
  };
};
