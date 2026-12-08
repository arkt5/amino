import { bigint, boolean, index, integer, jsonb, pgTable, primaryKey, text } from 'drizzle-orm/pg-core';

export interface BlockedUserItemColumn {
  uid: string;
  displayName: string;
  avatarUrl?: string;
  handle?: string;
}

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash'),
  authProvider: text('auth_provider', { enum: ['password', 'google'] }).notNull(),
  aminoId: text('amino_id').notNull().unique(),
  aminoIdLower: text('amino_id_lower').notNull().unique(),
  username: text('username').notNull(),
  usernameLower: text('username_lower').notNull(),
  bio: text('bio').notNull().default(''),
  avatarUrl: text('avatar_url'),
  // أُضيفت بالدفعة ١٠ب — مراجعة profileService.ts/settingsService.ts الفعليين
  // كشفت حقولاً لم تكن بمخطّط الدفعة ٢ (بُني قبل قراءة هذين الملفين تحديداً).
  bannerUrl: text('banner_url'),
  coins: integer('coins').notNull().default(0),
  lastDailyXpDate: text('last_daily_xp_date').notNull().default(''),
  notificationsEnabled: boolean('notifications_enabled').notNull().default(true),
  blockedUsers: jsonb('blocked_users').$type<BlockedUserItemColumn[]>().notNull().default([]),
  xp: integer('xp').notNull().default(0),
  level: integer('level').notNull().default(1),
  followersCount: integer('followers_count').notNull().default(0),
  followingCount: integer('following_count').notNull().default(0),
  chatRequestPolicy: text('chat_request_policy', { enum: ['all', 'following', 'off'] })
    .notNull()
    .default('all'),
  createdAt: bigint('created_at', { mode: 'number' }).notNull(),
  updatedAt: bigint('updated_at', { mode: 'number' }).notNull(),
}, (table) => [
  index('users_username_lower_idx').on(table.usernameLower),
]);

// يستبدل users/{uid}/following و users/{uid}/followers معاً — كانتا مجموعتين
// منفصلتين بفيرستور لأن كل اتجاه يحتاج مسار كتابة مستقلاً؛ جدول علائقي واحد
// بفهرسين (follower_id, followed_id) يخدم الاتجاهين بلا تكرار.
export const userFollows = pgTable('user_follows', {
  followerId: text('follower_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  followedId: text('followed_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  createdAt: bigint('created_at', { mode: 'number' }).notNull(),
}, (table) => [
  primaryKey({ columns: [table.followerId, table.followedId] }),
  index('user_follows_followed_idx').on(table.followedId),
]);
