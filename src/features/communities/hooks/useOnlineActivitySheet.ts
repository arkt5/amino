import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { userProfileService } from '../../../core/services/userProfileService.ts';
import { CommunityRole } from '../../../core/services/permissionsService.ts';
import { communityMembersService } from '../services/communityMembersService.ts';
import { CommunityMemberCard, buildCards } from './useCommunityMembers.ts';

const NEW_MEMBERS_PREVIEW_SIZE = 5;

/**
 * Leaders + newest members for the "what's happening now" sheet. Lazy on
 * purpose: nothing is read until the sheet is opened for the first time
 * (`enabled`), and the result is kept for later opens of the same community —
 * the online list and follow state come from the page's own
 * `useCommunityPresence` instance, so no read is duplicated here.
 */
export const useOnlineActivitySheet = (communityId: string | undefined, enabled: boolean) => {
  const { t } = useLocale();

  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [leaders, setLeaders] = useState<CommunityMemberCard[]>([]);
  const [newMembers, setNewMembers] = useState<CommunityMemberCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  const latestRequestRef = useRef<string | undefined>(undefined);

  const load = useCallback(async () => {
    if (!communityId) return;
    latestRequestRef.current = communityId;
    setLoading(true);
    setError(null);

    try {
      const [leaderRefs, newMemberRefs] = await Promise.all([
        communityMembersService.getCommunityLeaders(communityId),
        communityMembersService.getNewMembers(communityId, NEW_MEMBERS_PREVIEW_SIZE),
      ]);

      // Display-level dedup, same priority as CommunityMembersPage: leaders win.
      const leaderUidSet = new Set(leaderRefs.map((l) => l.uid));
      const leaderRoleMap = new Map<string, CommunityRole>(leaderRefs.map((l) => [l.uid, l.role]));
      const newFiltered = newMemberRefs.filter((m) => !leaderUidSet.has(m.uid));

      const uids = Array.from(new Set([...leaderRefs.map((l) => l.uid), ...newFiltered.map((m) => m.uid)]));
      const profiles = uids.length ? await userProfileService.getPublicUserProfiles(uids) : [];
      const profileMap = new Map(profiles.map((p) => [p.uid, p]));

      if (!isMountedRef.current || latestRequestRef.current !== communityId) return;

      setLeaders(buildCards(leaderRefs, profileMap, leaderRoleMap));
      setNewMembers(buildCards(newFiltered, profileMap));
      setLoadedFor(communityId);
    } catch (err) {
      console.error('Failed to load online activity sheet members:', err);
      if (isMountedRef.current && latestRequestRef.current === communityId) setError(t.errorOccurred);
    } finally {
      if (isMountedRef.current && latestRequestRef.current === communityId) setLoading(false);
    }
  }, [communityId, t.errorOccurred]);

  useEffect(() => {
    if (enabled && communityId && loadedFor !== communityId && !loading && !error) {
      void load();
    }
  }, [enabled, communityId, loadedFor, loading, error, load]);

  return { leaders, newMembers, loading, error, refetch: load };
};
