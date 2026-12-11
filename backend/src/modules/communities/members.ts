import { and, asc, desc, eq, gt } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { communityMemberships, communityRoles } from '../../db/schema/index.js';
import type { CommunityRole } from './membership.js';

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
  /** userId آخر عضو بالصفحة الحالية، أو null لو كانت آخر صفحة — مؤشر
   * ترقيم بسيط بقيمة عادية، لا شيء خاص بمحرّك قاعدة بيانات (استبدال مباشر
   * لمسار مستند Firestore الكامل الذي كان يُستخدَم كمؤشر بالنظام القديم). */
  nextCursor: string | null;
}

/** يطابق communityMembersService.getCommunityLeaders — كل owner/curator، دفعة واحدة بلا ترقيم. */
export async function getCommunityLeaders(communityId: string): Promise<CommunityLeaderRef[]> {
  const rows = await db
    .select({ uid: communityRoles.userId, role: communityRoles.role })
    .from(communityRoles)
    .where(eq(communityRoles.communityId, communityId));
  return rows.filter((r) => r.role === 'owner' || r.role === 'curator');
}

/** يطابق communityMembersService.getNewMembers — أحدث الأعضاء انضماماً. */
export async function getNewMembers(communityId: string, pageSize = 8): Promise<CommunityMemberRef[]> {
  const rows = await db
    .select({ uid: communityMemberships.userId, joinedAt: communityMemberships.joinedAt })
    .from(communityMemberships)
    .where(eq(communityMemberships.communityId, communityId))
    .orderBy(desc(communityMemberships.joinedAt))
    .limit(pageSize);
  return rows;
}

/**
 * يطابق communityMembersService.getMembersPage — ترقيم بمؤشر مستقر بمعرّف
 * المستخدم (كان بمعرّف مستند Firestore بنفس الغرض: ترتيب ثابت بلا حاجة
 * لحقل زمني، لا لتسلسل زمني فعلي).
 */
export async function getMembersPage(
  communityId: string,
  cursor: string | null,
  pageSize = 20,
): Promise<CommunityMembersPageResult> {
  const conditions = cursor
    ? and(eq(communityMemberships.communityId, communityId), gt(communityMemberships.userId, cursor))
    : eq(communityMemberships.communityId, communityId);

  const rows = await db
    .select({ uid: communityMemberships.userId, joinedAt: communityMemberships.joinedAt })
    .from(communityMemberships)
    .where(conditions)
    .orderBy(asc(communityMemberships.userId))
    .limit(pageSize);

  const nextCursor = rows.length === pageSize ? rows[rows.length - 1].uid : null;
  return { members: rows, nextCursor };
}
