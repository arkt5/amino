import { and, eq, gt } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { communityMemberships } from '../../db/schema/communities.js';
import { presence } from '../../db/schema/presence.js';
import { forbidden } from '../../lib/errors.js';

/** يطابق presenceService.ONLINE_THRESHOLD_MS — دقيقتان. */
export const ONLINE_THRESHOLD_MS = 2 * 60_000;

async function assertCommunityMember(userId: string, communityId: string): Promise<void> {
  const [row] = await db
    .select({ userId: communityMemberships.userId })
    .from(communityMemberships)
    .where(and(eq(communityMemberships.userId, userId), eq(communityMemberships.communityId, communityId)))
    .limit(1);
  if (!row) {
    throw forbidden('presence/not-a-community-member', 'You must be a member of this community');
  }
}

/**
 * يطابق presenceService.writeHeartbeat — upsert بسجل المستخدم الخاص فقط،
 * epoch number دائماً (لا serverTimestamp). يشترط عضوية المنتدى فعلياً
 * (security-spec.md قسم ٩)، خلافاً للنسخة الأصلية التي تبتلع كل خطأ بصمت —
 * هنا التحقق صريح قبل الكتابة بدل الاعتماد على رفض قاعدة أمان لاحقاً.
 */
export async function writeHeartbeat(communityId: string, userId: string): Promise<void> {
  await assertCommunityMember(userId, communityId);
  await db
    .insert(presence)
    .values({ communityId, userId, lastActiveAt: Date.now() })
    .onConflictDoUpdate({
      target: [presence.communityId, presence.userId],
      set: { lastActiveAt: Date.now() },
    });
}

/** يطابق presenceService.clearPresence — أفضل-جهد، لا يرمي أبداً (نفس السلوك الأصلي). */
export async function clearPresence(communityId: string, userId: string): Promise<void> {
  try {
    await db.delete(presence).where(and(eq(presence.communityId, communityId), eq(presence.userId, userId)));
  } catch {
    // أفضل-جهد — مغادرة صفحة عابرة، لا حلقة تغذية راجعة للمستخدم.
  }
}

/**
 * يطابق presenceService.getOnlineUserIds — استعلام مدى مباشر، لا جلب كل
 * الأعضاء وفلترتهم (القسم ٤ من CLAUDE.md). يشترط عضوية القارئ نفسه أيضاً.
 */
export async function getOnlineUserIds(communityId: string, requesterId: string): Promise<string[]> {
  await assertCommunityMember(requesterId, communityId);
  const rows = await db
    .select({ userId: presence.userId })
    .from(presence)
    .where(and(eq(presence.communityId, communityId), gt(presence.lastActiveAt, Date.now() - ONLINE_THRESHOLD_MS)));
  return rows.map((r) => r.userId);
}
