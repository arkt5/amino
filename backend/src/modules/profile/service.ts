import { and, eq, inArray, ne, sql } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { userFollows, users } from '../../db/schema/users.js';
import { badRequest, conflict, forbidden, notFound } from '../../lib/errors.js';
import { getLevelProgress, DAILY_LOGIN_XP } from '../../lib/xpLevel.js';
import { isUniqueViolation } from '../auth/service.js';

export interface PublicUserProfile {
  uid: string;
  username?: string;
  displayName?: string;
  avatarUrl?: string;
  bio?: string;
  level?: number;
  xp?: number;
}

type UserRow = typeof users.$inferSelect;

function toPublicProfile(row: UserRow): PublicUserProfile {
  return {
    uid: row.id,
    username: row.username || undefined,
    displayName: row.username || undefined,
    avatarUrl: row.avatarUrl || undefined,
    bio: row.bio || undefined,
    level: row.level,
    xp: row.xp,
  };
}

/** يطابق userProfileService.getPublicUserProfile — بطاقة خفيفة، قراءة صرفة لا تنشئ. */
export async function getPublicProfile(userId: string): Promise<PublicUserProfile | null> {
  const [row] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return row ? toPublicProfile(row) : null;
}

/** يطابق userProfileService.getPublicUserProfiles — دفعة واحدة IN، يحافظ على ترتيب الإدخال. */
export async function getPublicProfiles(userIds: string[]): Promise<PublicUserProfile[]> {
  const uniqueIds = Array.from(new Set(userIds.filter(Boolean)));
  if (uniqueIds.length === 0) return [];

  const rows = await db.select().from(users).where(inArray(users.id, uniqueIds));
  const byId = new Map(rows.map((r) => [r.id, toPublicProfile(r)]));
  return uniqueIds.flatMap((id) => {
    const profile = byId.get(id);
    return profile ? [profile] : [];
  });
}

export interface MyProfile {
  id: string;
  username: string;
  aminoId: string;
  avatarUrl: string;
  bannerUrl: string;
  bio: string;
  level: number;
  xp: number;
  lastDailyXpDate: string;
  coins: number;
  stats: { followersCount: number; followingCount: number };
  createdAt: number;
  updatedAt: number;
}

function toMyProfile(row: UserRow): MyProfile {
  const { level } = getLevelProgress(row.xp);
  return {
    id: row.id,
    username: row.username,
    aminoId: row.aminoId,
    avatarUrl: row.avatarUrl || '',
    bannerUrl: row.bannerUrl || '',
    bio: row.bio,
    level,
    xp: row.xp,
    lastDailyXpDate: row.lastDailyXpDate,
    coins: row.coins,
    stats: { followersCount: row.followersCount, followingCount: row.followingCount },
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

/**
 * يطابق profileService.getUserProfile — بخلاف الأصل، لا حاجة لمسار "أنشئ إن
 * غاب" (fetch-or-create): التسجيل بهذا الباكند ينشئ صف users دائماً، فلا
 * حالة "مستخدم موثَّق بلا وثيقة" ممكنة أصلاً. level يُحسَب من xp دائماً
 * (يطابق نفس سلوك الأصل: لا يثق بحقل level المخزَّن لصفحة المالك).
 */
export async function getMyProfile(userId: string): Promise<MyProfile | null> {
  const [row] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return row ? toMyProfile(row) : null;
}

export interface UpdateProfileInput {
  username?: string;
  aminoId?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  bio?: string;
}

/**
 * يطابق profileService.isAminoIdTaken — يستهلكه useEditProfile.ts فعلياً
 * (تحقق حي قبل الإرسال). القيد الحقيقي يبقى قيد UNIQUE بقاعدة البيانات وقت
 * الكتابة الفعلية (updateMyProfile أدناه) — هذا الفحص إفادة واجهة مبكرة
 * فقط، عرضة نظرياً لسباق بين الفحص والكتابة، مقبول لأنه ليس مصدر الحقيقة.
 */
export async function isAminoIdTaken(aminoId: string, excludeUserId?: string): Promise<boolean> {
  const cleanId = aminoId.trim().toLowerCase().replace(/^@/, '');
  if (!cleanId) return false;

  const [row] = await db.select({ id: users.id }).from(users).where(eq(users.aminoIdLower, cleanId)).limit(1);
  if (!row) return false;
  return row.id !== excludeUserId;
}

/**
 * يطابق profileService.updateProfile — تفرّد aminoId يُفرَض بقيد UNIQUE
 * حقيقي بقاعدة البيانات (لا استعلام isAminoIdTaken منفصل عرضة لسباق، انظر
 * docs/backend-migration.md "ما لا يمكن تنفيذه حالياً" #٣ — أول قيد حُلّ
 * فعلياً بالدفعة ٣، مُعاد استخدامه هنا لنفس السبب).
 */
export async function updateMyProfile(userId: string, updates: UpdateProfileInput): Promise<void> {
  const patch: Partial<typeof users.$inferInsert> = { updatedAt: Date.now() };

  if (updates.username !== undefined) {
    patch.username = updates.username;
    patch.usernameLower = updates.username.trim().toLowerCase();
  }
  if (updates.aminoId !== undefined) {
    const cleanId = updates.aminoId.trim().toLowerCase().replace(/^@/, '');
    if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(cleanId)) {
      throw badRequest('profile/invalid-amino-id', 'Amino ID must be 3-30 characters (letters, numbers, _.-)');
    }
    patch.aminoId = cleanId;
    patch.aminoIdLower = cleanId.toLowerCase();
  }
  if (updates.avatarUrl !== undefined) patch.avatarUrl = updates.avatarUrl;
  if (updates.bannerUrl !== undefined) patch.bannerUrl = updates.bannerUrl;
  if (updates.bio !== undefined) patch.bio = updates.bio;

  try {
    await db.update(users).set(patch).where(eq(users.id, userId));
  } catch (error) {
    // عمودان UNIQUE منفصلان (amino_id وamino_id_lower) — كلاهما قد يُخالَف
    // أولاً حسب ترتيب فحص Postgres الداخلي، اكتُشف حياً أن amino_id (لا
    // amino_id_lower فقط كما افترضت أول مرة) هو من رُفض فعلياً هنا.
    if (isUniqueViolation(error, 'users_amino_id_unique') || isUniqueViolation(error, 'users_amino_id_lower_unique')) {
      throw conflict('profile/amino-id-taken', 'This Amino ID is already taken');
    }
    throw error;
  }
}

/** يطابق profileService.followUser — عام، بلا ربط بمنتدى (مختلف عن communities/follow.ts). */
export async function followUser(followerId: string, followedId: string): Promise<void> {
  if (followerId === followedId) {
    throw badRequest('profile/cannot-follow-self', 'Cannot follow yourself');
  }
  const [target] = await db.select({ id: users.id }).from(users).where(eq(users.id, followedId)).limit(1);
  if (!target) {
    throw notFound('profile/user-not-found', 'User not found');
  }

  await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ followerId: userFollows.followerId })
      .from(userFollows)
      .where(and(eq(userFollows.followerId, followerId), eq(userFollows.followedId, followedId)))
      .limit(1);
    if (existing) return; // idempotent

    await tx.insert(userFollows).values({ followerId, followedId, createdAt: Date.now() });
    await tx.update(users).set({ followingCount: sql`${users.followingCount} + 1` }).where(eq(users.id, followerId));
    await tx.update(users).set({ followersCount: sql`${users.followersCount} + 1` }).where(eq(users.id, followedId));
  });
}

export async function unfollowUser(followerId: string, followedId: string): Promise<void> {
  await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ followerId: userFollows.followerId })
      .from(userFollows)
      .where(and(eq(userFollows.followerId, followerId), eq(userFollows.followedId, followedId)))
      .limit(1);
    if (!existing) return; // idempotent

    await tx.delete(userFollows).where(and(eq(userFollows.followerId, followerId), eq(userFollows.followedId, followedId)));
    await tx
      .update(users)
      .set({ followingCount: sql`GREATEST(${users.followingCount} - 1, 0)` })
      .where(eq(users.id, followerId));
    await tx
      .update(users)
      .set({ followersCount: sql`GREATEST(${users.followersCount} - 1, 0)` })
      .where(eq(users.id, followedId));
  });
}

export async function checkIsFollowing(followerId: string, followedId: string): Promise<boolean> {
  const [row] = await db
    .select({ followerId: userFollows.followerId })
    .from(userFollows)
    .where(and(eq(userFollows.followerId, followerId), eq(userFollows.followedId, followedId)))
    .limit(1);
  return !!row;
}

export async function getUserFollowersIds(userId: string, limitCount = 50): Promise<string[]> {
  const rows = await db.select({ id: userFollows.followerId }).from(userFollows).where(eq(userFollows.followedId, userId)).limit(limitCount);
  return rows.map((r) => r.id);
}

export async function getUserFollowingIds(userId: string, limitCount = 50): Promise<string[]> {
  const rows = await db.select({ id: userFollows.followedId }).from(userFollows).where(eq(userFollows.followerId, userId)).limit(limitCount);
  return rows.map((r) => r.id);
}

/**
 * يطابق xpService.checkDailyLoginXP — مرة واحدة لكل يوم UTC، يتتبّع عبر
 * lastDailyXpDate ('YYYY-MM-DD').
 */
export async function claimDailyLoginXp(userId: string): Promise<{ awarded: boolean; xpAwarded: number; newXp: number; newLevel: number }> {
  const [row] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!row) {
    throw forbidden('profile/user-not-found', 'User not found');
  }

  const todayStr = new Date().toISOString().split('T')[0];
  if (row.lastDailyXpDate === todayStr) {
    const { level } = getLevelProgress(row.xp);
    return { awarded: false, xpAwarded: 0, newXp: row.xp, newLevel: level };
  }

  const newXp = row.xp + DAILY_LOGIN_XP;
  const { level: newLevel } = getLevelProgress(newXp);
  // CAS: الشرط `lastDailyXpDate !== todayStr` ضمن WHERE نفسه (لا تحقق سابق فقط)
  // يضمن فوز طلب واحد فقط لو وصل طلبان متزامنان قبل أن يكتب أيٌّ منهما —
  // بلا هذا الشرط هنا، كلاهما كان يقرأ نفس row.xp القديم ويكتب نفس newXp (أثر
  // غير ضار عملياً لمنح يومي بسيط)، لكنه نمط غير آمن لو تغيّر منطق الحساب
  // مستقبلاً ليعتمد على قيمة متغيرة. يطابق نمط CAS بـauth/service.ts
  // (refreshSession) — نفس المبدأ، أثر أخف بكثير هنا.
  const [updated] = await db
    .update(users)
    .set({ xp: newXp, level: newLevel, lastDailyXpDate: todayStr })
    .where(and(eq(users.id, userId), ne(users.lastDailyXpDate, todayStr)))
    .returning({ id: users.id });

  if (!updated) {
    // طلب متزامن آخر سبقنا بنفس الشرط — لا تمنح مرتين، أعد حالة "تم سابقاً".
    const [fresh] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    const { level } = getLevelProgress(fresh?.xp ?? row.xp);
    return { awarded: false, xpAwarded: 0, newXp: fresh?.xp ?? row.xp, newLevel: level };
  }

  return { awarded: true, xpAwarded: DAILY_LOGIN_XP, newXp, newLevel };
}
