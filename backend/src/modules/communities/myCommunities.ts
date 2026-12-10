import { and, desc, eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { communities, communityMemberships, communityRoles } from '../../db/schema/index.js';
import type { CommunityRole } from './membership.js';
import { toCommunityResponse, type CommunityResponse } from './service.js';

export interface MyCommunityEntry {
  community: CommunityResponse;
  role: CommunityRole;
}

/**
 * يطابق communitiesService.listenToUserCommunities من ناحية النتيجة، لكن
 * بـJOIN واحد بدل مسارين منفصلين (استعلام عضويات ← دفعات documentId() in
 * لجلب المنتديات). يضم role مباشرة أيضاً — تحسين حقيقي على النمط الأصلي
 * الذي كان permissionsService.getUserRoles يجلبه بنداء ثانٍ منفصل؛ JOIN مع
 * community_roles هنا يغنينا عن الرحلة الثانية.
 */
export async function listMyCommunities(userId: string): Promise<MyCommunityEntry[]> {
  const rows = await db
    .select({ community: communities, role: communityRoles.role })
    .from(communityMemberships)
    .innerJoin(communities, eq(communityMemberships.communityId, communities.id))
    .leftJoin(
      communityRoles,
      and(
        eq(communityRoles.communityId, communityMemberships.communityId),
        eq(communityRoles.userId, communityMemberships.userId),
      ),
    )
    .where(eq(communityMemberships.userId, userId))
    .orderBy(desc(communityMemberships.joinedAt));

  return rows.map((r) => ({
    community: toCommunityResponse(r.community),
    role: r.role ?? 'member',
  }));
}
