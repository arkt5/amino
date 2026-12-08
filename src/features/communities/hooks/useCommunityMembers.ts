import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { userProfileService, PublicUserProfile } from '../../../core/services/userProfileService.ts';
import { communityXpService } from '../../../core/services/communityXpService.ts';
import { communityMembersService } from '../services/communityMembersService.ts';
import { CommunityRole } from '../../../core/services/permissionsService.ts';

export interface CommunityMemberCard {
  uid: string;
  displayName: string;
  avatarUrl: string;
  level: number;
  leaderRole?: CommunityRole;
}

export const buildCards = (
  refs: { uid: string }[],
  profiles: Map<string, PublicUserProfile>,
  leaderRoles?: Map<string, CommunityRole>
): CommunityMemberCard[] =>
  refs.map((ref) => {
    const profile = profiles.get(ref.uid);
    return {
      uid: ref.uid,
      displayName: profile?.displayName || profile?.username || '',
      avatarUrl: profile?.avatarUrl || '',
      level: typeof profile?.level === 'number' ? profile.level : 1,
      leaderRole: leaderRoles?.get(ref.uid),
    };
  });

export const useCommunityMembers = (communityId?: string) => {
  const { user } = useAuthContext();
  const { t } = useLocale();

  const isMountedRef = useRef<boolean>(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [leaders, setLeaders] = useState<CommunityMemberCard[]>([]);
  const [newMembers, setNewMembers] = useState<CommunityMemberCard[]>([]);
  const [allMembers, setAllMembers] = useState<CommunityMemberCard[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());
  const [followPendingIds, setFollowPendingIds] = useState<Set<string>>(new Set());

  const loadInitial = useCallback(async () => {
    if (!communityId) {
      if (isMountedRef.current) setLoading(false);
      return;
    }

    if (isMountedRef.current) {
      setLoading(true);
      setError(null);
    }

    try {
      const [leaderRefs, newMemberRefs, firstPage, followingIdsList] = await Promise.all([
        communityMembersService.getCommunityLeaders(communityId),
        communityMembersService.getNewMembers(communityId, 8),
        communityMembersService.getMembersPage(communityId, null, 20),
        // Capped at 50 — same limit as the global follow system this replaced
        // (userProfileService.getUserFollowingIds' default), so a member
        // following hundreds of people in one community doesn't turn this
        // into an unbounded collection read on every page load.
        user?.uid && communityId
          ? communityXpService.getCommunityFollowingIds(user.uid, communityId, 50)
          : Promise.resolve([]),
      ]);

      // Display-level dedup: a member shown by a higher-priority section
      // (leaders, then new members) is excluded from lower ones.
      const leaderUidSet = new Set(leaderRefs.map((l) => l.uid));
      const leaderRoleMap = new Map<string, CommunityRole>(leaderRefs.map((l) => [l.uid, l.role]));

      const newMembersFiltered = newMemberRefs.filter((m) => !leaderUidSet.has(m.uid));
      const newMemberUidSet = new Set(newMembersFiltered.map((m) => m.uid));

      const allMembersFiltered = firstPage.members.filter(
        (m) => !leaderUidSet.has(m.uid) && !newMemberUidSet.has(m.uid)
      );

      const allUids = Array.from(
        new Set<string>([
          ...leaderRefs.map((l) => l.uid),
          ...newMembersFiltered.map((m) => m.uid),
          ...allMembersFiltered.map((m) => m.uid),
        ])
      );

      const profiles = await userProfileService.getPublicUserProfiles(allUids);
      const profileMap = new Map(profiles.map((p) => [p.uid, p]));

      if (!isMountedRef.current) return;

      setLeaders(buildCards(leaderRefs, profileMap, leaderRoleMap));
      setNewMembers(buildCards(newMembersFiltered, profileMap));
      setAllMembers(buildCards(allMembersFiltered, profileMap));
      setCursor(firstPage.nextCursor);
      setHasMore(firstPage.nextCursor !== null);
      setFollowingIds(new Set(followingIdsList));
    } catch (err) {
      console.error('Failed to load community members:', err);
      if (isMountedRef.current) setError(t.errorOccurred);
    } finally {
      if (isMountedRef.current) setLoading(false);
    }
  }, [communityId, user?.uid, t.errorOccurred]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const loadMoreAllMembers = useCallback(async () => {
    if (!communityId || loadingMore || !hasMore) return;

    setLoadingMore(true);
    try {
      const page = await communityMembersService.getMembersPage(communityId, cursor, 20);

      const alreadyShownUids = new Set<string>([
        ...leaders.map((m) => m.uid),
        ...newMembers.map((m) => m.uid),
        ...allMembers.map((m) => m.uid),
      ]);
      const filtered = page.members.filter((m) => !alreadyShownUids.has(m.uid));

      const profiles = filtered.length
        ? await userProfileService.getPublicUserProfiles(filtered.map((m) => m.uid))
        : [];
      const profileMap = new Map(profiles.map((p) => [p.uid, p]));

      if (!isMountedRef.current) return;

      setAllMembers((prev) => [...prev, ...buildCards(filtered, profileMap)]);
      setCursor(page.nextCursor);
      setHasMore(page.nextCursor !== null);
    } catch (err) {
      console.error('Failed to load more community members:', err);
    } finally {
      if (isMountedRef.current) setLoadingMore(false);
    }
  }, [communityId, cursor, hasMore, loadingMore, leaders, newMembers, allMembers]);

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

  return {
    leaders,
    newMembers,
    allMembers,
    loading,
    error,
    refetch: loadInitial,
    loadingMore,
    hasMore,
    loadMoreAllMembers,
    currentUserId: user?.uid,
    followingIds,
    followPendingIds,
    toggleFollow,
  };
};
