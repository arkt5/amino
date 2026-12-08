import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { profileService } from '../services/profileService.ts';

/**
 * Thin, action-only wrapper around profileService.followUser/unfollowUser for
 * consumers outside the profile feature that already track follow-state
 * themselves (e.g. a member list computed once from the current user's
 * following list) and don't need useFollowStatus's per-target realtime
 * listener. Exported via features/profile/index.ts — the only sanctioned
 * cross-feature boundary — no new follow/unfollow logic is introduced here.
 */
export const useFollowActions = () => {
  const { user } = useAuthContext();

  const follow = (targetUserId: string): Promise<boolean> => {
    if (!user?.uid) return Promise.resolve(false);
    return profileService.followUser(user.uid, targetUserId);
  };

  const unfollow = (targetUserId: string): Promise<boolean> => {
    if (!user?.uid) return Promise.resolve(false);
    return profileService.unfollowUser(user.uid, targetUserId);
  };

  return { follow, unfollow };
};
