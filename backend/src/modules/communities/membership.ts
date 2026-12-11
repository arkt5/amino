import { and, eq, sql } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { communities, communityMemberships, communityRoles } from '../../db/schema/index.js';
import { badRequest, forbidden, notFound } from '../../lib/errors.js';
import { getChannel } from '../../realtime/channel.js';

export type CommunityRole = 'owner' | 'curator' | 'member';

/** يستبدل onSnapshot على users/{uid}/memberships بالواجهة (listenToUserMemberships/
 * listenToUserCommunities) — القناة تُبلِّغ "تغيّر شيء" فقط، لا تبث الفرق؛
 * العميل يُعيد جلب REST بعد الحدث (نفس مبدأ القسم د بالتقرير المعتمَد: حالة
 * كاملة عند إعادة الاتصال/التغيير، لا دلتا). */
export function userCommunitiesChannelKey(userId: string): string {
  return `user:${userId}:communities`;
}

function publishMyCommunitiesChanged(userId: string): void {
  getChannel(userCommunitiesChannelKey(userId)).publish('communities:changed', {});
}

export interface MembershipResponse {
  communityId: string;
  role: CommunityRole;
  joinedAt: number;
  xp: number;
  level: number;
  nickname: string | null;
  avatarUrl: string | null;
  bannerUrl: string | null;
  bio: string | null;
  popularity: number;
  followersCount: number;
  followingCount: number;
}

/**
 * مصدر الحقيقة الوحيد للدور — community_roles حصراً، لا عمود على
 * community_memberships (راجع تعليق المخطّط بالدفعة ٦أ). غياب سجل الدور
 * يعني عضواً عادياً (نفس افتراض permissionsService.getUserRole الحالي).
 */
export async function getUserRole(communityId: string, userId: string): Promise<CommunityRole> {
  const [row] = await db
    .select({ role: communityRoles.role })
    .from(communityRoles)
    .where(and(eq(communityRoles.communityId, communityId), eq(communityRoles.userId, userId)))
    .limit(1);
  return row?.role ?? 'member';
}

function toMembershipResponse(
  row: typeof communityMemberships.$inferSelect,
  role: CommunityRole,
): MembershipResponse {
  return {
    communityId: row.communityId,
    role,
    joinedAt: row.joinedAt,
    xp: row.xp,
    level: row.level,
    nickname: row.nickname,
    avatarUrl: row.avatarUrl,
    bannerUrl: row.bannerUrl,
    bio: row.bio,
    popularity: row.popularity,
    followersCount: row.followersCount,
    followingCount: row.followingCount,
  };
}

export async function getMembership(userId: string, communityId: string): Promise<MembershipResponse | null> {
  const [row] = await db
    .select()
    .from(communityMemberships)
    .where(and(eq(communityMemberships.userId, userId), eq(communityMemberships.communityId, communityId)))
    .limit(1);
  if (!row) return null;
  const role = await getUserRole(communityId, userId);
  return toMembershipResponse(row, role);
}

/** انضمام idempotent — يطابق communitiesService.joinCommunity (معاملة، قراءة قبل كتابة). */
export async function joinCommunity(userId: string, communityId: string): Promise<void> {
  const changed = await db.transaction(async (tx) => {
    const [community] = await tx.select().from(communities).where(eq(communities.id, communityId)).limit(1);
    if (!community) {
      throw notFound('communities/not-found', 'Community not found');
    }

    const [existing] = await tx
      .select({ userId: communityMemberships.userId })
      .from(communityMemberships)
      .where(and(eq(communityMemberships.userId, userId), eq(communityMemberships.communityId, communityId)))
      .limit(1);
    if (existing) return false; // idempotent

    const now = Date.now();
    await tx.insert(communityMemberships).values({ userId, communityId, xp: 0, level: 1, joinedAt: now });
    await tx
      .update(communities)
      .set({ membersCount: sql`${communities.membersCount} + 1`, updatedAt: now })
      .where(eq(communities.id, communityId));
    return true;
  });

  if (changed) publishMyCommunitiesChanged(userId);
}

/**
 * مغادرة idempotent — يطابق communitiesService.leaveCommunity بإضافة واحدة
 * مقصودة: **منع المالك من المغادرة يُفرَض هنا فعلياً بالخادم**، لا بالواجهة
 * فقط كما كان (permissionsService.canLeaveCommunity=false للمالك كان قيداً
 * على الزر وحده — قواعد Firestore لم تمنعه فعلياً، ثغرة استخدام مباشر
 * للخدمة ممكنة نظرياً). لا حذف لسجل الدور عند مغادرة عضو/قائد عادي — نفس
 * سلوك النظام الحالي (سجل دور يتيم يبقى، لا يُقرأ لغير الأعضاء عملياً).
 */
export async function leaveCommunity(userId: string, communityId: string): Promise<void> {
  const role = await getUserRole(communityId, userId);
  if (role === 'owner') {
    throw badRequest('communities/owner-cannot-leave', 'The community owner cannot leave — transfer ownership first');
  }

  const changed = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ userId: communityMemberships.userId })
      .from(communityMemberships)
      .where(and(eq(communityMemberships.userId, userId), eq(communityMemberships.communityId, communityId)))
      .limit(1);
    if (!existing) return false; // idempotent

    await tx
      .delete(communityMemberships)
      .where(and(eq(communityMemberships.userId, userId), eq(communityMemberships.communityId, communityId)));
    await tx
      .update(communities)
      .set({ membersCount: sql`GREATEST(${communities.membersCount} - 1, 0)`, updatedAt: Date.now() })
      .where(eq(communities.id, communityId));
    return true;
  });

  if (changed) publishMyCommunitiesChanged(userId);
}

/**
 * قدرة جديدة لم تكن ممكنة بقواعد Firestore إطلاقاً (docs/security-spec.md
 * "ما لا يمكن تنفيذه حالياً" #١: "لا يملك مالك المنتدى صلاحية حذف سجل عضوية
 * عضو آخر") — الباكند الخاص بصلاحية خادم مركزية يقدر ينفّذها الآن فعلياً،
 * بتفويض owner/curator يطابق permissionsService.getRolePermissions.canKickMembers
 * الحالي (كلاهما True هناك بالفعل، لهذا لا قيد إضافي بين owner/curator هنا
 * غير حماية المالك من الطرد).
 */
export async function kickMember(actorId: string, communityId: string, targetUserId: string): Promise<void> {
  if (actorId === targetUserId) {
    throw badRequest('communities/cannot-kick-self', 'Use leave instead of kicking yourself');
  }

  const actorRole = await getUserRole(communityId, actorId);
  if (actorRole !== 'owner' && actorRole !== 'curator') {
    throw forbidden('communities/not-authorized', 'Only owners and curators can remove members');
  }

  const targetRole = await getUserRole(communityId, targetUserId);
  if (targetRole === 'owner') {
    throw badRequest('communities/cannot-kick-owner', 'Cannot remove the community owner');
  }

  const changed = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ userId: communityMemberships.userId })
      .from(communityMemberships)
      .where(and(eq(communityMemberships.userId, targetUserId), eq(communityMemberships.communityId, communityId)))
      .limit(1);
    if (!existing) return false; // idempotent — already not a member

    await tx
      .delete(communityMemberships)
      .where(and(eq(communityMemberships.userId, targetUserId), eq(communityMemberships.communityId, communityId)));
    // الطرد يزيل صفة القائد أيضاً إن وُجدت — خلافاً للمغادرة الطوعية، الطرد
    // إزالة كاملة مقصودة، لا أثر يتيم.
    await tx
      .delete(communityRoles)
      .where(and(eq(communityRoles.userId, targetUserId), eq(communityRoles.communityId, communityId)));
    await tx
      .update(communities)
      .set({ membersCount: sql`GREATEST(${communities.membersCount} - 1, 0)`, updatedAt: Date.now() })
      .where(eq(communities.id, communityId));
    return true;
  });

  if (changed) publishMyCommunitiesChanged(targetUserId);
}
