import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { presenceService } from '../../../core/services/presenceService.ts';
import { userProfileService } from '../../../core/services/userProfileService.ts';
import { communityXpService } from '../../../core/services/communityXpService.ts';
import { CommunityMemberCard } from './useCommunityMembers.ts';

const HEARTBEAT_INTERVAL_MS = 90 * 1000;

interface UseCommunityPresenceOptions {
  /** Writes/refreshes the current user's own heartbeat while mounted. */
  heartbeat?: boolean;
  /**
   * Fetches the online-members list (+ follow state). Defaults to true; pass
   * false for callers that only want the heartbeat side-effect (e.g.
   * CommunityPage, which has no online-members UI of its own) — skips two
   * reads (getOnlineUserIds, getPublicUserProfiles) that would otherwise go
   * unused.
   */
  loadList?: boolean;
}

/**
 * Online-members presence for one community: writes/refreshes the current
 * user's own heartbeat while mounted (when `heartbeat` is true), and does a
 * one-time fetch (never a listener — see docs/backend-migration.md section
 * 12) of who else is currently online, hydrated into the same
 * `CommunityMemberCard` shape `CommunityMembersPage` already uses. No
 * `leaderRole` here — presence doesn't track community roles, and fetching
 * them per online member would be an extra read this feature doesn't need
 * (MemberRow already renders fine with `leaderRole` absent).
 */
export const useCommunityPresence = (
  communityId?: string,
  { heartbeat = false, loadList = true }: UseCommunityPresenceOptions = {}
) => {
  const { user } = useAuthContext();
  const { t } = useLocale();

  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [onlineMembers, setOnlineMembers] = useState<CommunityMemberCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());
  const [followPendingIds, setFollowPendingIds] = useState<Set<string>>(new Set());

  // Guards against a stale response overwriting fresher state when
  // `communityId` changes without this hook unmounting (e.g. ChatHubPage's
  // community rail: isMountedRef alone doesn't catch this, since the
  // component is still mounted the whole time — only the requested
  // community changed). Set synchronously at the start of every load() call,
  // before any await, so whichever call started LAST always "wins" the race
  // regardless of which one resolves first.
  const latestRequestRef = useRef<string | undefined>(undefined);

  const load = useCallback(async () => {
    latestRequestRef.current = communityId;

    if (!communityId || !loadList) {
      if (isMountedRef.current) setLoading(false);
      return;
    }

    const requestId = communityId;

    if (isMountedRef.current) {
      setLoading(true);
      setError(null);
    }

    try {
      const [uids, followingIdsList] = await Promise.all([
        presenceService.getOnlineUserIds(communityId),
        // Same 50-cap as useCommunityMembers.ts's identical fetch.
        user?.uid ? communityXpService.getCommunityFollowingIds(user.uid, communityId, 50) : Promise.resolve([]),
      ]);
      if (!isMountedRef.current || latestRequestRef.current !== requestId) return;

      setFollowingIds(new Set(followingIdsList));

      if (uids.length === 0) {
        setOnlineMembers([]);
        setLoading(false);
        return;
      }

      const profiles = await userProfileService.getPublicUserProfiles(uids);
      if (!isMountedRef.current || latestRequestRef.current !== requestId) return;

      const profileMap = new Map(profiles.map((p) => [p.uid, p]));
      setOnlineMembers(
        uids.map((uid): CommunityMemberCard => {
          const profile = profileMap.get(uid);
          return {
            uid,
            displayName: profile?.displayName || profile?.username || '',
            avatarUrl: profile?.avatarUrl || '',
            level: typeof profile?.level === 'number' ? profile.level : 1,
          };
        })
      );
      setLoading(false);
    } catch (err) {
      console.error('Failed to load online members:', err);
      if (isMountedRef.current && latestRequestRef.current === requestId) {
        setError(t.errorOccurred);
        setLoading(false);
      }
    }
  }, [communityId, user?.uid, loadList, t.errorOccurred]);

  const toggleFollow = useCallback(
    async (targetUid: string) => {
      if (!user?.uid || !communityId || user.uid === targetUid || followPendingIds.has(targetUid)) return;

      const isCurrentlyFollowing = followingIds.has(targetUid);
      setFollowPendingIds((prev) => new Set(prev).add(targetUid));

      try {
        const ok = isCurrentlyFollowing
          ? await communityXpService.unfollowCommunityMember(communityId, user.uid, targetUid)
          : await communityXpService.followCommunityMember(communityId, user.uid, targetUid);
        if (ok && isMountedRef.current) {
          setFollowingIds((prev) => {
            const next = new Set(prev);
            if (isCurrentlyFollowing) {
              next.delete(targetUid);
            } else {
              next.add(targetUid);
            }
            return next;
          });
        }
      } finally {
        if (isMountedRef.current) {
          setFollowPendingIds((prev) => {
            const next = new Set(prev);
            next.delete(targetUid);
            return next;
          });
        }
      }
    },
    [user?.uid, communityId, followingIds, followPendingIds]
  );

  useEffect(() => {
    load();
  }, [load]);

  // Heartbeat: written once on mount, refreshed on an interval while this
  // screen stays mounted, cleared (best-effort) on unmount — never a
  // listener, see docs/backend-migration.md section 12.
  useEffect(() => {
    if (!heartbeat || !communityId || !user?.uid) return;

    const uid = user.uid;
    void presenceService.writeHeartbeat(communityId, uid);
    const interval = setInterval(() => {
      void presenceService.writeHeartbeat(communityId, uid);
    }, HEARTBEAT_INTERVAL_MS);

    return () => {
      clearInterval(interval);
      void presenceService.clearPresence(communityId, uid);
    };
  }, [heartbeat, communityId, user?.uid]);

  return {
    onlineMembers,
    onlineCount: onlineMembers.length,
    loading,
    error,
    refetch: load,
    currentUserId: user?.uid,
    followingIds,
    followPendingIds,
    toggleFollow,
  };
};
