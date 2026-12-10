import { and, eq, gte, inArray, isNull, ne, or, sql } from 'drizzle-orm';
import { db } from '../../db/client.js';
import {
  chatMembers,
  chats,
  communities,
  communityFollows,
  communityMemberships,
  communityRoles,
  comments,
  messages,
  postLikes,
  postPollVotes,
  sessions,
  userFollows,
  users,
} from '../../db/schema/index.js';
import { env } from '../../lib/env.js';
import { generateOpaqueToken, hashPassword, hashToken, verifyPassword } from '../../lib/crypto.js';
import { badRequest, conflict, forbidden, unauthorized } from '../../lib/errors.js';
import { generateId } from '../../lib/ids.js';
import { getChannel } from '../../realtime/channel.js';
import { userCommunitiesChannelKey } from '../communities/membership.js';
import type { LoginInput, RegisterInput } from './schema.js';

export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  authProvider: 'password' | 'google';
}

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
  accessExpiresAt: number;
  refreshExpiresAt: number;
}

type UserRow = typeof users.$inferSelect;

export function toAppUser(row: UserRow): AppUser {
  return {
    uid: row.id,
    email: row.email,
    displayName: row.username,
    photoURL: row.avatarUrl,
    authProvider: row.authProvider,
  };
}

/** يميّز خطأ تعارض UNIQUE عن أي خطأ آخر بمحرّك postgres.js (رمز 23505 القياسي بـPostgreSQL). */
export function isUniqueViolation(error: unknown, constraint: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: string }).code === '23505' &&
    'constraint_name' in error &&
    (error as { constraint_name?: string }).constraint_name === constraint
  );
}

// نفس منطق authService.registerWithEmail الحالي بالواجهة (base + اقتطاع ١٥ +
// لاحقة قصيرة) — الفارق الوحيد: لا uid من Firebase لاشتقاق اللاحقة، فتُستخدم
// generateId بدلاً. قيد UNIQUE الحقيقي على amino_id_lower (لا موجود بفيرستور،
// انظر docs/backend-migration.md "ما لا يمكن تنفيذه حالياً" #٣) يمنع التصادم
// ذرياً — التصادم نظرياً وارد فقط لو تكرر نفس username ونفس ٥ أحرف عشوائية
// معاً، فمحاولات قليلة تكفي عملياً.
export function deriveAminoId(username: string): string {
  const base = username.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 15) || 'user';
  const suffix = generateId().slice(0, 5).toLowerCase();
  return `${base}_${suffix}`;
}

function buildSession(userId: string, rotatedFromId: string | null, now: number) {
  const accessToken = generateOpaqueToken();
  const refreshToken = generateOpaqueToken();
  const accessExpiresAt = now + env.SESSION_ACCESS_TTL_MINUTES * 60_000;
  const refreshExpiresAt = now + env.SESSION_REFRESH_TTL_DAYS * 86_400_000;

  return {
    tokens: { accessToken, refreshToken, accessExpiresAt, refreshExpiresAt },
    row: {
      id: generateId(),
      userId,
      accessTokenHash: hashToken(accessToken),
      refreshTokenHash: hashToken(refreshToken),
      rotatedFromId,
      createdAt: now,
      accessExpiresAt,
      refreshExpiresAt,
    },
  };
}

export async function createSession(userId: string, rotatedFromId: string | null = null): Promise<SessionTokens> {
  const { tokens, row } = buildSession(userId, rotatedFromId, Date.now());
  await db.insert(sessions).values(row);

  return tokens;
}

export async function registerUser(input: RegisterInput): Promise<{ user: AppUser; session: SessionTokens }> {
  const passwordHash = await hashPassword(input.password);
  const now = Date.now();

  const MAX_AMINO_ID_ATTEMPTS = 5;
  for (let attempt = 0; attempt < MAX_AMINO_ID_ATTEMPTS; attempt++) {
    const aminoId = deriveAminoId(input.username);
    try {
      const [row] = await db
        .insert(users)
        .values({
          id: generateId(),
          email: input.email,
          passwordHash,
          authProvider: 'password',
          aminoId,
          aminoIdLower: aminoId.toLowerCase(),
          username: input.username,
          usernameLower: input.username.toLowerCase(),
          createdAt: now,
          updatedAt: now,
        })
        .returning();

      const session = await createSession(row.id);
      return { user: toAppUser(row), session };
    } catch (error) {
      if (isUniqueViolation(error, 'users_email_unique')) {
        throw conflict('auth/email-already-in-use', 'An account with this email already exists');
      }
      // كلا العمودين (amino_id/amino_id_lower) يحملان نفس القيمة هنا
      // (deriveAminoId يُنتج نصاً صغيراً بالكامل أصلاً) — Postgres قد يُبلّغ
      // عن أيّهما أولاً، اكتُشف حياً بالدفعة ١٠ب أن amino_id (لا _lower فقط
      // كما افتُرض أول مرة) هو ما رُفض فعلياً باختبار مشابه.
      if (isUniqueViolation(error, 'users_amino_id_unique') || isUniqueViolation(error, 'users_amino_id_lower_unique')) {
        continue; // صدام لاحقة عشوائية — أعد المحاولة بلاحقة جديدة
      }
      throw error;
    }
  }
  throw conflict('auth/amino-id-generation-failed', 'Could not generate a unique identifier, please retry');
}

export async function loginUser(input: LoginInput): Promise<{ user: AppUser; session: SessionTokens }> {
  const [row] = await db.select().from(users).where(eq(users.email, input.email)).limit(1);

  // رسالة عامة موحَّدة لغياب الحساب/غياب كلمة المرور (حساب Google فقط)/كلمة
  // مرور خاطئة معاً — نفس مبدأ منع enumeration الموثَّق بـ
  // docs/backend-migration.md لمسار إعادة تعيين كلمة المرور، مطبَّق هنا بنفس الصرامة.
  const invalidCredentials = () => unauthorized('auth/invalid-credentials', 'Invalid email or password');

  if (!row || !row.passwordHash) {
    throw invalidCredentials();
  }
  const valid = await verifyPassword(row.passwordHash, input.password);
  if (!valid) {
    throw invalidCredentials();
  }

  const session = await createSession(row.id);
  return { user: toAppUser(row), session };
}

export async function refreshSession(refreshToken: string): Promise<SessionTokens> {
  const hash = hashToken(refreshToken);
  const now = Date.now();
  const rotated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(sessions)
      .set({ revokedAt: now })
      .where(and(
        eq(sessions.refreshTokenHash, hash),
        isNull(sessions.revokedAt),
        gte(sessions.refreshExpiresAt, now),
      ))
      .returning({ id: sessions.id, userId: sessions.userId });

    if (!row) return null;

    const child = buildSession(row.userId, row.id, now);
    await tx.insert(sessions).values(child.row);
    return child.tokens;
  });
  if (rotated) return rotated;

  const result = await db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(sessions)
      .where(eq(sessions.refreshTokenHash, hash))
      .for('update')
      .limit(1);

    if (!row) return { kind: 'missing' as const };

    const checkedAt = Date.now();
    if (row.refreshExpiresAt < checkedAt) {
      if (row.revokedAt === null) {
        await tx.update(sessions).set({ revokedAt: checkedAt }).where(eq(sessions.id, row.id));
      }
      return { kind: 'expired' as const };
    }

    if (row.revokedAt !== null) {
      const gracePeriodMs = env.REFRESH_REUSE_GRACE_SECONDS * 1000;
      if (checkedAt - row.revokedAt < gracePeriodMs) {
        const [childRow] = await tx
          .select({ id: sessions.id })
          .from(sessions)
          .where(and(
            eq(sessions.rotatedFromId, row.id),
            eq(sessions.createdAt, row.revokedAt),
          ))
          .limit(1);
        if (childRow) {
          const child = buildSession(row.userId, row.id, checkedAt);
          await tx.insert(sessions).values(child.row);
          return { kind: 'success' as const, session: child.tokens };
        }
      }

      await tx
        .update(sessions)
        .set({ revokedAt: checkedAt })
        .where(and(eq(sessions.userId, row.userId), isNull(sessions.revokedAt)));
      return { kind: 'reuse' as const };
    }

    return { kind: 'missing' as const };
  });

  if (result.kind === 'success') return result.session;
  if (result.kind === 'expired') throw unauthorized('auth/refresh-expired');
  if (result.kind === 'reuse') {
    throw unauthorized('auth/session-reuse-detected', 'Session invalidated for security — please log in again');
  }
  throw unauthorized('auth/invalid-refresh-token');
}

export async function revokeSession(accessToken: string): Promise<void> {
  const hash = hashToken(accessToken);
  await db
    .update(sessions)
    .set({ revokedAt: Date.now() })
    .where(and(eq(sessions.accessTokenHash, hash), isNull(sessions.revokedAt)));
}

/**
 * يطابق authService.changePassword — تحقق من كلمة المرور الحالية ثم كتابة
 * الجديدة، مع إبطال كل الجلسات الأخرى (نفس سلوك Firebase الموثَّق بـ
 * docs/backend-migration.md قسم ٦). تبسيط متعمَّد على تدفّق reauthenticate
 * المنفصل بفيرستور: التحقق من كلمة المرور الحالية يحدث كخطوة من نفس الطلب
 * لا نداء سابق مستقل — نفس الضمان الأمني (لا تغيير بلا إثبات هوية حديث)
 * بخطوة واحدة أبسط.
 */
/**
 * يطابق authService.reauthenticateCurrentUser لحسابات كلمة المرور —
 * تحقق بلا تغيير، مستخدَمة قبل إجراءات لا تحتاج تغيير كلمة المرور نفسها
 * (مثال: تسجيل خروج بتأكيد هوية، LogoutPage.tsx). حسابات Google تتجاوز هذا
 * التحقق (صلاحية الجلسة الحالية وحدها) — نفس تبسيط deleteAccount الموثَّق أعلاه.
 */
export async function verifyPasswordOnly(userId: string, password: string): Promise<void> {
  const [row] = await db.select({ passwordHash: users.passwordHash }).from(users).where(eq(users.id, userId)).limit(1);
  if (!row || !row.passwordHash) {
    throw badRequest('auth/no-password-set', 'This account has no password');
  }
  const valid = await verifyPassword(row.passwordHash, password);
  if (!valid) {
    throw unauthorized('auth/wrong-password', 'Password is incorrect');
  }
}

export async function changePassword(userId: string, currentAccessToken: string, currentPassword: string, newPassword: string): Promise<void> {
  const [row] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!row || !row.passwordHash) {
    throw badRequest('auth/no-password-set', 'This account has no password to change');
  }
  const valid = await verifyPassword(row.passwordHash, currentPassword);
  if (!valid) {
    throw unauthorized('auth/wrong-password', 'Current password is incorrect');
  }

  const newHash = await hashPassword(newPassword);
  const now = Date.now();
  await db.update(users).set({ passwordHash: newHash, updatedAt: now }).where(eq(users.id, userId));

  // يبطل كل الجلسات الأخرى — يُبقي الجلسة الحالية وحدها سارية، فلا يُسجَّل
  // المستخدم نفسه خروجاً فور تغييره كلمة مروره.
  const currentHash = hashToken(currentAccessToken);
  await db
    .update(sessions)
    .set({ revokedAt: now })
    .where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt), ne(sessions.accessTokenHash, currentHash)));
}

/**
 * يحذف المنتديات التي يملكها والدردشات العامة التي يستضيفها والخاصة التي هو طرف فيها
 * داخل معاملة واحدة، ثم يعتمد على قيود الحذف المتتالي ويعيد حساب العدادات والرسالة الأحدث.
 * حسابات كلمة المرور تتطلب currentPassword؛ وحسابات Google تتطلب الجلسة الحالية.
 */
export async function deleteAccount(userId: string, currentPassword?: string): Promise<void> {
  const [row] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!row) {
    throw notFoundUser();
  }
  if (row.authProvider === 'password') {
    if (!row.passwordHash || !currentPassword) {
      throw badRequest('auth/password-required', 'Current password is required to delete this account');
    }
    const valid = await verifyPassword(row.passwordHash, currentPassword);
    if (!valid) {
      throw unauthorized('auth/wrong-password', 'Current password is incorrect');
    }
  }
  const affectedCommunityMembers = new Set<string>();
  await db.transaction(async (tx) => {
    const likedPosts = await tx.select({ postId: postLikes.postId }).from(postLikes).where(eq(postLikes.userId, userId));
    const commentedPosts = await tx.select({ postId: comments.postId }).from(comments).where(eq(comments.authorId, userId));
    const votedPosts = await tx.select({ postId: postPollVotes.postId }).from(postPollVotes).where(eq(postPollVotes.userId, userId));
    const userFollowRows = await tx
      .select({ followerId: userFollows.followerId, followedId: userFollows.followedId })
      .from(userFollows)
      .where(or(eq(userFollows.followerId, userId), eq(userFollows.followedId, userId)));
    const communityFollowRows = await tx
      .select({
        communityId: communityFollows.communityId,
        followerId: communityFollows.followerId,
        followedId: communityFollows.followedId,
      })
      .from(communityFollows)
      .where(or(eq(communityFollows.followerId, userId), eq(communityFollows.followedId, userId)));
    const communityMembershipRows = await tx
      .select({ communityId: communityMemberships.communityId })
      .from(communityMemberships)
      .where(eq(communityMemberships.userId, userId));
    const chatMembershipRows = await tx
      .select({ chatId: chatMembers.chatId })
      .from(chatMembers)
      .where(eq(chatMembers.userId, userId));
    const sentMessageRows = await tx
      .select({ chatId: messages.chatId })
      .from(messages)
      .where(eq(messages.senderId, userId));

    const createdCommunities = await tx
      .select({ id: communities.id })
      .from(communities)
      .where(eq(communities.createdBy, userId));
    const ownedRoles = await tx
      .select({ id: communityRoles.communityId })
      .from(communityRoles)
      .where(and(eq(communityRoles.userId, userId), eq(communityRoles.role, 'owner')));
    const ownedCommunityIds = [...new Set([
      ...createdCommunities.map((community) => community.id),
      ...ownedRoles.map((role) => role.id),
    ])];
    const ownedCommunityIdSet = new Set(ownedCommunityIds);
    const communityChats = ownedCommunityIds.length > 0
      ? await tx.select({ id: chats.id }).from(chats).where(inArray(chats.communityId, ownedCommunityIds))
      : [];
    const affectedPostIds = [...new Set([
      ...likedPosts.map((post) => post.postId),
      ...commentedPosts.map((comment) => comment.postId),
      ...votedPosts.map((vote) => vote.postId),
    ])];
    const affectedCommunityIds = [...new Set(communityMembershipRows
      .map((membership) => membership.communityId)
      .filter((communityId) => !ownedCommunityIdSet.has(communityId)))];
    const affectedUserIds = [...new Set(userFollowRows
      .flatMap((follow) => [follow.followerId, follow.followedId])
      .filter((followedUserId) => followedUserId !== userId))];
    const affectedCommunityMemberships = new Map<string, { communityId: string; userId: string }>();
    for (const follow of communityFollowRows) {
      if (ownedCommunityIdSet.has(follow.communityId)) continue;
      for (const memberId of [follow.followerId, follow.followedId]) {
        if (memberId === userId) continue;
        const key = `${follow.communityId}\0${memberId}`;
        affectedCommunityMemberships.set(key, { communityId: follow.communityId, userId: memberId });
      }
    }

    if (ownedCommunityIds.length > 0) {
      const formerMembers = await tx
        .select({ userId: communityMemberships.userId })
        .from(communityMemberships)
        .where(inArray(communityMemberships.communityId, ownedCommunityIds));
      for (const member of formerMembers) {
        if (member.userId !== userId) affectedCommunityMembers.add(member.userId);
      }
      await tx.delete(communities).where(inArray(communities.id, ownedCommunityIds));
    }

    const hostedPublicChats = await tx
      .select({ id: chats.id })
      .from(chats)
      .where(and(
        eq(chats.type, 'public'),
        or(eq(chats.hostId, userId), and(isNull(chats.hostId), eq(chats.createdBy, userId))),
      ));
    if (hostedPublicChats.length > 0) {
      await tx.delete(chats).where(inArray(chats.id, hostedPublicChats.map((chat) => chat.id)));
    }

    const privateChats = await tx
      .select({ id: chats.id })
      .from(chats)
      .where(and(
        eq(chats.type, 'private'),
        or(eq(chats.participantA, userId), eq(chats.participantB, userId)),
      ));
    if (privateChats.length > 0) {
      await tx.delete(chats).where(inArray(chats.id, privateChats.map((chat) => chat.id)));
    }
    const deletedChatIds = new Set([
      ...communityChats.map((chat) => chat.id),
      ...hostedPublicChats.map((chat) => chat.id),
      ...privateChats.map((chat) => chat.id),
    ]);
    const affectedMemberChatIds = [...new Set(chatMembershipRows
      .map((membership) => membership.chatId)
      .filter((chatId) => !deletedChatIds.has(chatId)))];
    const affectedMessageChatIds = [...new Set(sentMessageRows
      .map((message) => message.chatId)
      .filter((chatId) => !deletedChatIds.has(chatId)))];

    await tx.delete(users).where(eq(users.id, userId));

    if (affectedPostIds.length > 0) {
      await tx.execute(sql`
        UPDATE posts AS p
        SET likes_count = (SELECT COUNT(*)::integer FROM post_likes AS pl WHERE pl.post_id = p.id),
            comments_count = (SELECT COUNT(*)::integer FROM comments AS c WHERE c.post_id = p.id),
            votes_total = (SELECT COUNT(*)::integer FROM post_poll_votes AS pv WHERE pv.post_id = p.id),
            option_votes = (
              SELECT COALESCE(jsonb_object_agg(option_counts.option_id, option_counts.votes), '{}'::jsonb)
              FROM (
                SELECT poll_option.value->>'id' AS option_id, COUNT(pv.option_id)::integer AS votes
                FROM jsonb_array_elements(p.options) AS poll_option(value)
                LEFT JOIN post_poll_votes AS pv
                  ON pv.post_id = p.id AND pv.option_id = poll_option.value->>'id'
                GROUP BY poll_option.value->>'id'
              ) AS option_counts
            )
        WHERE p.id IN (${sql.join(affectedPostIds.map((id) => sql`${id}`), sql`, `)})
      `);
    }
    if (affectedCommunityIds.length > 0) {
      await tx.execute(sql`
        UPDATE communities AS c
        SET members_count = (SELECT COUNT(*)::integer FROM community_memberships AS cm WHERE cm.community_id = c.id)
        WHERE c.id IN (${sql.join(affectedCommunityIds.map((id) => sql`${id}`), sql`, `)})
      `);
    }
    if (affectedMemberChatIds.length > 0) {
      await tx.execute(sql`
        UPDATE chats AS c
        SET members_count = (SELECT COUNT(*)::integer FROM chat_members AS cm WHERE cm.chat_id = c.id)
        WHERE c.id IN (${sql.join(affectedMemberChatIds.map((id) => sql`${id}`), sql`, `)})
      `);
    }
    if (affectedUserIds.length > 0) {
      await tx.execute(sql`
        UPDATE users AS u
        SET followers_count = (SELECT COUNT(*)::integer FROM user_follows AS f WHERE f.followed_id = u.id),
            following_count = (SELECT COUNT(*)::integer FROM user_follows AS f WHERE f.follower_id = u.id)
        WHERE u.id IN (${sql.join(affectedUserIds.map((id) => sql`${id}`), sql`, `)})
      `);
    }
    const affectedCommunityMembershipRows = [...affectedCommunityMemberships.values()];
    if (affectedCommunityMembershipRows.length > 0) {
      const membershipTuples = affectedCommunityMembershipRows.map((membership) =>
        sql`(${membership.communityId}, ${membership.userId})`);
      await tx.execute(sql`
        UPDATE community_memberships AS cm
        SET followers_count = (
              SELECT COUNT(*)::integer FROM community_follows AS f
              WHERE f.followed_id = cm.user_id AND f.community_id = cm.community_id
            ),
            following_count = (
              SELECT COUNT(*)::integer FROM community_follows AS f
              WHERE f.follower_id = cm.user_id AND f.community_id = cm.community_id
            )
        WHERE (cm.community_id, cm.user_id) IN (${sql.join(membershipTuples, sql`, `)})
      `);
    }
    if (affectedMessageChatIds.length > 0) {
      await tx.execute(sql`
        UPDATE chats AS c
        SET last_message_at = COALESCE(
              (SELECT m.created_at FROM messages AS m WHERE m.chat_id = c.id ORDER BY m.created_at DESC, m.id DESC LIMIT 1),
              c.created_at
            ),
            last_message_text = COALESCE(
              (SELECT CASE m.kind
                  WHEN 'audio' THEN '🎤'
                  WHEN 'image' THEN '📷'
                  ELSE m.text
                END
               FROM messages AS m WHERE m.chat_id = c.id ORDER BY m.created_at DESC, m.id DESC LIMIT 1),
              ''
            )
        WHERE c.id IN (${sql.join(affectedMessageChatIds.map((id) => sql`${id}`), sql`, `)})
      `);
    }
  });

  for (const memberId of affectedCommunityMembers) {
    getChannel(userCommunitiesChannelKey(memberId)).publish('communities:changed', {});
  }
}

function notFoundUser() {
  return forbidden('auth/user-not-found', 'User not found');
}

export async function getUserFromAccessToken(accessToken: string): Promise<AppUser | null> {
  const hash = hashToken(accessToken);
  const now = Date.now();

  const rows = await db
    .select({ user: users, session: sessions })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.accessTokenHash, hash))
    .limit(1);

  const row = rows[0];
  if (!row || row.session.revokedAt !== null || row.session.accessExpiresAt < now) {
    return null;
  }
  return toAppUser(row.user);
}
