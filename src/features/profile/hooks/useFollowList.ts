import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { userProfileService, PublicUserProfile } from '../../../core/services/userProfileService.ts';
import { useProfilesMap } from '../../../core/hooks/useProfilesMap.ts';

export const useFollowList = (targetUserId?: string, type: 'followers' | 'following' = 'followers') => {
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
    if (!targetUserId) {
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
      // Fetch IDs with limit(50) on the subcollection query
      const fetchedIds = type === 'followers'
        ? await userProfileService.getUserFollowersIds(targetUserId, 50)
        : await userProfileService.getUserFollowingIds(targetUserId, 50);

      if (isMountedRef.current) {
        setIds(fetchedIds);
      }
    } catch (err) {
      console.error(`[useFollowList] Error fetching ${type}:`, err);
      if (isMountedRef.current) {
        setError(t.errorOccurred);
      }
    } finally {
      if (isMountedRef.current) {
        setIdsLoading(false);
      }
    }
  }, [targetUserId, type, t.errorOccurred]);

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
