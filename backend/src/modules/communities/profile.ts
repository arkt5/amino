import { and, eq } from 'drizzle-orm';
import { db } from '../../db/client';
import { communityMemberships } from '../../db/schema/index';
import { notFound } from '../../lib/errors';
import type { CommunityProfileUpdateInput } from './schema';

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

  if (Object.keys(patch).length === 0) return;

  const result = await db
    .update(communityMemberships)
    .set(patch)
    .where(and(eq(communityMemberships.userId, userId), eq(communityMemberships.communityId, communityId)))
    .returning({ userId: communityMemberships.userId });

  if (result.length === 0) {
    throw notFound('communities/not-a-member', 'You are not a member of this community');
  }
}
