import { bigint, pgTable, primaryKey, text } from 'drizzle-orm/pg-core';
import { communities } from './communities.js';
import { users } from './users.js';

// heartbeat محصور بمنتدى واحد، لا حقل عام على users — نفس سبب فيرستور
// (تفادي جلب كل الأعضاء وفلترتهم). جدول SQL عادي كافٍ الآن (بيانات قصيرة
// العمر تُستبعَد تلقائياً بشرط WHERE عند القراءة، لا حذف مطلوب) — الانتقال
// لـRedis TTL مبرَّر فقط لو ظهرت حاجة أداء فعلية لاحقاً، لا مقدَّماً.
export const presence = pgTable('presence', {
  communityId: text('community_id')
    .notNull()
    .references(() => communities.id, { onDelete: 'cascade' }),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  lastActiveAt: bigint('last_active_at', { mode: 'number' }).notNull(),
}, (table) => [
  primaryKey({ columns: [table.communityId, table.userId] }),
]);
