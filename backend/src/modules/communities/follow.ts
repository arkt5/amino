import { and, eq, sql } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { communityFollows, communityMemberships } from '../../db/schema/index.js';
import { badRequest, notFound } from '../../lib/errors.js';

/**
 * متابعة عضو داخل منتدى واحد — منفصلة عمداً عن نظام المتابعة العام
 * (user_follows، خارج نطاق دفعة المنتديات هذه، يخص فيتشر profile منفصلاً
 * لم يُجدوَل بعد). يطابق communityXpService.followCommunityMember.
 */
export async function followCommunityMember(
  communityId: string,
  followerId: string,
  followedId: string,
): Promise<void> {
  if (followerId === followedId) {
    throw badRequest('communities/cannot-follow-self', 'Cannot follow yourself');
  }

  await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ followerId: communityFollows.followerId })
      .from(communityFollows)
      .where(
        and(
          eq(communityFollows.followerId, followerId),
          eq(communityFollows.followedId, followedId),
          eq(communityFollows.communityId, communityId),
        ),
      )
      .limit(1);
    if (existing) return; // idempotent

    const [followerMembership] = await tx
      .select({ userId: communityMemberships.userId })
      .from(communityMemberships)
      .where(and(eq(communityMemberships.userId, followerId), eq(communityMemberships.communityId, communityId)))
      .limit(1);
    const [followedMembership] = await tx
      .select({ userId: communityMemberships.userId })
      .from(communityMemberships)
      .where(and(eq(communityMemberships.userId, followedId), eq(communityMemberships.communityId, communityId)))
      .limit(1);
    if (!followerMembership || !followedMembership) {
      throw notFound('communities/not-a-member', 'Both users must be members of this community');
    }

    await tx.insert(communityFollows).values({ followerId, followedId, communityId, createdAt: Date.now() });
    await tx
      .update(communityMemberships)
      .set({ followingCount: sql`${communityMemberships.followingCount} + 1` })
      .where(and(eq(communityMemberships.userId, followerId), eq(communityMemberships.communityId, communityId)));
    await tx
      .update(communityMemberships)
      .set({ followersCount: sql`${communityMemberships.followersCount} + 1` })
      .where(and(eq(communityMemberships.userId, followedId), eq(communityMemberships.communityId, communityId)));
  });
}

export async function unfollowCommunityMember(
  communityId: string,
  followerId: string,
  followedId: string,
): Promise<void> {
  await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ followerId: communityFollows.followerId })
      .from(communityFollows)
      .where(
        and(
          eq(communityFollows.followerId, followerId),
          eq(communityFollows.followedId, followedId),
          eq(communityFollows.communityId, communityId),
        ),
      )
      .limit(1);
    if (!existing) return; // idempotent

    await tx
      .delete(communityFollows)
      .where(
        and(
          eq(communityFollows.followerId, followerId),
          eq(communityFollows.followedId, followedId),
          eq(communityFollows.communityId, communityId),
        ),
      );
    await tx
      .update(communityMemberships)
      .set({ followingCount: sql`GREATEST(${communityMemberships.followingCount} - 1, 0)` })
      .where(and(eq(communityMemberships.userId, followerId), eq(communityMemberships.communityId, communityId)));
    await tx
      .update(communityMemberships)
      .set({ followersCount: sql`GREATEST(${communityMemberships.followersCount} - 1, 0)` })
      .where(and(eq(communityMemberships.userId, followedId), eq(communityMemberships.communityId, communityId)));
  });
}

export async function getCommunityFollowingIds(userId: string, communityId: string, limitCount?: number): Promise<string[]> {
  const base = db
    .select({ followedId: communityFollows.followedId })
    .from(communityFollows)
    .where(and(eq(communityFollows.followerId, userId), eq(communityFollows.communityId, communityId)));
  const rows = limitCount ? await base.limit(limitCount) : await base;
  return rows.map((r) => r.followedId);
}

export async function getCommunityFollowersIds(userId: string, communityId: string, limitCount?: number): Promise<string[]> {
  const base = db
    .select({ followerId: communityFollows.followerId })
    .from(communityFollows)
    .where(and(eq(communityFollows.followedId, userId), eq(communityFollows.communityId, communityId)));
  const rows = limitCount ? await base.limit(limitCount) : await base;
  return rows.map((r) => r.followerId);
}

export async function checkIsFollowingCommunityMember(
  communityId: string,
  followerId: string,
  followedId: string,
): Promise<boolean> {
  const [row] = await db
    .select({ followerId: communityFollows.followerId })
    .from(communityFollows)
    .where(
      and(
        eq(communityFollows.followerId, followerId),
        eq(communityFollows.followedId, followedId),
        eq(communityFollows.communityId, communityId),
      ),
    )
    .limit(1);
  return !!row;
}
