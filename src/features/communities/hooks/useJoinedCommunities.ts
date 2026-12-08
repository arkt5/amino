import { useState, useEffect, useRef } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { communitiesService } from '../services/communitiesService.ts';
import { CommunityEntity } from '../../../core/types/community.types.ts';

/**
 * Lightweight realtime list of communities the current user has joined,
 * for the community switcher rail. Deliberately separate from
 * useUserCommunities, which additionally resolves per-community roles —
 * unneeded reads for a plain icon list. The subscription only runs while
 * `enabled` is true (drawer open), and is torn down otherwise.
 */
export const useJoinedCommunities = (enabled: boolean) => {
  const { user } = useAuthContext();
  const isMountedRef = useRef<boolean>(true);

  const [communities, setCommunities] = useState<CommunityEntity[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!enabled || !user?.uid) {
      if (isMountedRef.current) {
        setLoading(false);
      }
      return;
    }

    if (isMountedRef.current) {
      setLoading(true);
    }

    const unsubscribe = communitiesService.listenToUserCommunities(user.uid, (list) => {
      if (isMountedRef.current) {
        setCommunities(list);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [enabled, user?.uid]);

  return { communities, loading };
};
