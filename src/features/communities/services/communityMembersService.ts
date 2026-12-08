import { apiFetch } from '../../../core/config/api.ts';
import { CommunityRole } from '../../../core/services/permissionsService.ts';

export interface CommunityLeaderRef {
  uid: string;
  role: CommunityRole;
}

export interface CommunityMemberRef {
  uid: string;
  joinedAt: number;
}

export interface CommunityMembersPageResult {
  members: CommunityMemberRef[];
  /** Cursor for the next page, or null if this was the last page. */
  nextCursor: string | null;
}

export const communityMembersService = {
  /**
   * Full list of the community's owner/curator roles — always a small set,
   * fetched in one batch, no pagination needed.
   */
  async getCommunityLeaders(communityId: string): Promise<CommunityLeaderRef[]> {
    const { leaders } = await apiFetch<{ leaders: CommunityLeaderRef[] }>(`/communities/${communityId}/members/leaders`);
    return leaders;
  },

  /**
   * The most recently joined members across the whole community, newest first.
   */
  async getNewMembers(communityId: string, pageSize = 8): Promise<CommunityMemberRef[]> {
    const { members } = await apiFetch<{ members: CommunityMemberRef[] }>(
      `/communities/${communityId}/members/new?pageSize=${pageSize}`
    );
    return members;
  },

  /**
   * Paginated, unordered roster of the community's full membership set.
   * Pass the previous call's `nextCursor` to continue.
   */
  async getMembersPage(
    communityId: string,
    cursor: string | null,
    pageSize = 20
  ): Promise<CommunityMembersPageResult> {
    const params = new URLSearchParams({ pageSize: String(pageSize) });
    if (cursor) params.set('cursor', cursor);
    return apiFetch<CommunityMembersPageResult>(`/communities/${communityId}/members?${params.toString()}`);
  },
};
