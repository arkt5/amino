import { apiFetch } from '../config/api.ts';

/** How stale a heartbeat can be before its member is no longer considered online. */
export const ONLINE_THRESHOLD_MS = 2 * 60 * 1000;

export const presenceService = {
  /**
   * Writes/refreshes the current user's own presence heartbeat for one
   * community. Best-effort — no UI feedback loop for a background heartbeat.
   */
  async writeHeartbeat(communityId: string, _userId: string): Promise<void> {
    try {
      await apiFetch(`/communities/${communityId}/presence/heartbeat`, { method: 'POST' });
    } catch (err) {
      console.error('Error writing presence heartbeat:', err);
    }
  },

  /**
   * Best-effort removal of the current user's own heartbeat (leaving the
   * page/room) — an immediate "gone offline" signal instead of waiting for
   * ONLINE_THRESHOLD_MS to pass.
   */
  async clearPresence(communityId: string, _userId: string): Promise<void> {
    try {
      await apiFetch(`/communities/${communityId}/presence`, { method: 'DELETE' });
    } catch (err) {
      console.error('Error clearing presence heartbeat:', err);
    }
  },

  /**
   * One-time fetch (no listener) of the uids currently online in one community.
   */
  async getOnlineUserIds(communityId: string): Promise<string[]> {
    try {
      const { userIds } = await apiFetch<{ userIds: string[] }>(`/communities/${communityId}/presence/online`);
      return userIds;
    } catch (err) {
      console.error('Error fetching online member ids:', err);
      return [];
    }
  },
};
