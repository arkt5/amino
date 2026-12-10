import { and, eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { communityMemberships } from '../../db/schema/index.js';
import { notFound } from '../../lib/errors.js';
import type { CommunityProfileUpdateInput } from './schema.js';

/** يطابق communityXpService.updateCommunityProfile — تحديث جزئي، حقول محدَّدة فقط. */
export async function updateCommunityProfile(
  userId: string,
  communityId: string,
  updates: CommunityProfileUpdateInput,
): Promise<void> {
  const patch: Partial<typeof communityMemberships.$inferInsert> = {};
  if (updates.nickname !== undefined) patch.nickname = updates.nickname;
  if (updates.avatarUrl !== undefined) patch.avatarUrl = updates.avatarUrl;
  if (updates.bannerUrl !== undefined) patch.bannerUrl = updates.bannerUrl;
  if (updates.bio !== undefined) patch.bio = updates.bio;

  if (Object.keys(patch).length === 0) {
    // حتى بلا حقول صالحة للتحديث، غير العضو يجب أن يواجه not-a-member —
    // وإلا أعاد المسار 200 مضلّلاً لأي مستخدم مسجَّل (وُجد بمصفوفة P2.9).
    const [membership] = await db
      .select({ userId: communityMemberships.userId })
      .from(communityMemberships)
      .where(and(eq(communityMemberships.userId, userId), eq(communityMemberships.communityId, communityId)))
      .limit(1);
    if (!membership) {
      throw notFound('communities/not-a-member', 'You are not a member of this community');
    }
    return;
  }

  const result = await db
    .update(communityMemberships)
    .set(patch)
    .where(and(eq(communityMemberships.userId, userId), eq(communityMemberships.communityId, communityId)))
    .returning({ userId: communityMemberships.userId });

  if (result.length === 0) {
    throw notFound('communities/not-a-member', 'You are not a member of this community');
  }
}
