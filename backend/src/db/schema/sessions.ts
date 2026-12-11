import { bigint, pgTable, text } from 'drizzle-orm/pg-core';
import { users } from './users.js';

// رمز جلسة معتم (opaque) خادمي بالكامل — لا JWT، انظر تبرير القرار بالتقرير
// المعتمَد (القسم "المصادقة"). تُخزَّن تجزئة الرمزين لا القيمة الخام، بحيث
// اختراق قاعدة البيانات وحده لا يكفي لانتحال جلسة.
export const sessions = pgTable('sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  accessTokenHash: text('access_token_hash').notNull().unique(),
  refreshTokenHash: text('refresh_token_hash').notNull().unique(),
  // معرّف الجلسة التي دُوِّر منها هذا الرمز — لاكتشاف إعادة استخدام رمز رفرش
  // قديم بعد تدويره (سرقة محتملة)، فتُبطَل السلسلة كاملة عند اكتشافه.
  rotatedFromId: text('rotated_from_id'),
  userAgent: text('user_agent'),
  createdAt: bigint('created_at', { mode: 'number' }).notNull(),
  accessExpiresAt: bigint('access_expires_at', { mode: 'number' }).notNull(),
  refreshExpiresAt: bigint('refresh_expires_at', { mode: 'number' }).notNull(),
  revokedAt: bigint('revoked_at', { mode: 'number' }),
});

export const passwordResetTokens = pgTable('password_reset_tokens', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull().unique(),
  createdAt: bigint('created_at', { mode: 'number' }).notNull(),
  expiresAt: bigint('expires_at', { mode: 'number' }).notNull(),
  usedAt: bigint('used_at', { mode: 'number' }),
});
