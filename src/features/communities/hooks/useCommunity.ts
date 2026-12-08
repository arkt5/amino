import { useState, useEffect, useCallback, useRef } from 'react';
import { globalCommunitiesService } from '../../../core/services/globalCommunitiesService.ts';
import { communitiesService } from '../services/communitiesService.ts';
import { CommunityEntity } from '../../../core/types/community.types.ts';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useToast } from '../../../core/context/ToastContext.tsx';

export const useCommunity = (communityId?: string) => {
  const { user } = useAuthContext();
  const { t } = useLocale();
  const { showToast, showToastKey } = useToast();

  const isMountedRef = useRef<boolean>(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [community, setCommunity] = useState<CommunityEntity | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isMember, setIsMember] = useState<boolean>(false);
  const [isJoining, setIsJoining] = useState<boolean>(false);

  // 1. Fetch community details (single unified function with isMounted protection)
  const fetchCommunity = useCallback(async () => {
    if (!communityId) {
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
      const data = await globalCommunitiesService.getCommunityById(communityId);
      if (isMountedRef.current) {
        setCommunity(data);
      }
    } catch (err) {
      console.error('Failed to load community:', err);
      if (isMountedRef.current) {
        setError(t.errorOccurred);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [communityId, t.errorOccurred]);

  // Initial load or communityId change
  useEffect(() => {
    fetchCommunity();
  }, [fetchCommunity]);

  // 2. Realtime listener for user membership in this community
  useEffect(() => {
    if (!user || !communityId) {
      setIsMember(false);
      return;
    }

    const unsubscribe = communitiesService.listenToUserMemberships(user.uid, (memberIds) => {
      if (isMountedRef.current) {
        setIsMember(memberIds.has(communityId));
      }
    });

    return () => unsubscribe();
  }, [user, communityId]);

  // 3. Handle Joining Community
  const joinCommunity = async () => {
    if (!user || !community || isJoining) return;
    setIsJoining(true);
    try {
      const ok = await communitiesService.joinCommunity(user.uid, community);
      if (!ok) {
        showToast(t.errorOccurred, 'error');
        return;
      }
      showToastKey('communityJoinedSuccess', 'success');
      if (isMountedRef.current) {
        setIsMember(true);
      }
    } catch (err) {
      console.error('Failed to join community:', err);
      showToast(t.errorOccurred, 'error');
    } finally {
      if (isMountedRef.current) {
        setIsJoining(false);
      }
    }
  };

  return {
    community,
    loading,
    error,
    isMember,
    isJoining,
    joinCommunity,
    refetch: fetchCommunity,
  };
};
