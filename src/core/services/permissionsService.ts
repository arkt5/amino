import { apiFetch } from '../config/api.ts';

export type CommunityRole = 'owner' | 'curator' | 'member';

export interface CommunityPermissions {
  canEditCommunity: boolean;
  canEditGuidelines: boolean;
  canManageRoles: boolean;
  canKickMembers: boolean;
  canDeleteContent: boolean;
  canLeaveCommunity: boolean;
}

export const permissionsService = {
  /**
   * Derive explicit capability flags based on the user's role in a specific community.
   */
  getRolePermissions(role: CommunityRole): CommunityPermissions {
    switch (role) {
      case 'owner':
        return {
          canEditCommunity: true,
          canEditGuidelines: true,
          canManageRoles: true,
          canKickMembers: true,
          canDeleteContent: true,
          canLeaveCommunity: false, // Community creator cannot leave their own community
        };
      case 'curator':
        return {
          canEditCommunity: false,
          canEditGuidelines: true,
          canManageRoles: false,
          canKickMembers: true,
          canDeleteContent: true,
          canLeaveCommunity: true, // Curators are allowed to leave the community
        };
      case 'member':
      default:
        return {
          canEditCommunity: false,
          canEditGuidelines: false,
          canManageRoles: false,
          canKickMembers: false,
          canDeleteContent: false,
          canLeaveCommunity: true,
        };
    }
  },

  /**
   * يطابق getUserRole — الباكند هو مصدر الحقيقة الوحيد للدور (جدول
   * community_roles)، فلا حاجة لتراجع "legacy" عبر createdBy كما كان بالفيرستور
   * (كان مقصوداً لتغطية سجلات قديمة بلا وثيقة دور صريحة — لم يعد ممكناً ولا
   * لازماً هنا، صف community_roles يُنشَأ دائماً وقت إنشاء المنتدى).
   */
  async getUserRole(communityId: string, userId: string): Promise<CommunityRole> {
    if (!communityId || !userId) return 'member';
    try {
      const { membership } = await apiFetch<{ membership: { role: CommunityRole } | null }>(
        `/communities/${communityId}/members/${userId}/membership`
      );
      return membership?.role ?? 'member';
    } catch (err) {
      console.warn(`[permissionsService] Error getting user role for community ${communityId}:`, err);
      return 'member';
    }
  },

  /**
   * Helper to get full permissions directly
   */
  async getUserPermissions(communityId: string, userId: string): Promise<CommunityPermissions> {
    const role = await this.getUserRole(communityId, userId);
    return this.getRolePermissions(role);
  },

  /**
   * Batch fetches roles for multiple communities for a given user — نفس شكل
   * الأصل (استعلامات متوازية N، لا قناة SSE ولا نقطة نهاية دفعة جديدة، هذا
   * جلب لمرة واحدة لا اشتراك حي).
   */
  async getUserRoles(
    communities: { id: string; createdBy?: string }[],
    userId: string
  ): Promise<Record<string, CommunityRole>> {
    if (!communities || communities.length === 0 || !userId) return {};

    const rolesMap: Record<string, CommunityRole> = {};
    try {
      const results = await Promise.all(
        communities.map(async (comm) => ({
          commId: comm.id,
          role: await permissionsService.getUserRole(comm.id, userId),
        }))
      );
      for (const res of results) {
        rolesMap[res.commId] = res.role;
      }
    } catch (err) {
      console.warn('[permissionsService] Batch role fetching failed:', err);
      for (const comm of communities) {
        if (!rolesMap[comm.id]) {
          rolesMap[comm.id] = 'member';
        }
      }
    }

    return rolesMap;
  },
};
