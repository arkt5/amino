import { sql } from 'drizzle-orm';
import { bigint, boolean, check, index, integer, pgTable, primaryKey, text, uniqueIndex } from 'drizzle-orm/pg-core';
import { communities } from './communities.js';
import { users } from './users.js';

export const chats = pgTable('chats', {
  id: text('id').primaryKey(),
  communityId: text('community_id')
    .notNull()
    .references(() => communities.id, { onDelete: 'cascade' }),
  type: text('type', { enum: ['public', 'private'] }).notNull(),
  // ChatEntity بالواجهة يحمل هذه الحقول كنصوص دائماً (لا اختيارية) — ''
  // للدردشة الخاصة أو قبل التعديل، مطابقاً لسلوك Firestore الفعلي (كان
  // يكتب '' صراحة لا يحذف الحقل). راجعت chatService.ts كاملاً قبل هذه
  // الدفعة (بعد الدرس المستفاد من الدفعة ٦أ).
  name: text('name').notNull().default(''),
  bio: text('bio').notNull().default(''),
  iconUrl: text('icon_url').notNull().default(''),
  coverUrl: text('cover_url').notNull().default(''),
  createdBy: text('created_by').references(() => users.id, { onDelete: 'set null' }),
  // منفصل عن createdBy عمداً — createdBy ثابت للأبد (سجل تاريخي)، hostId
  // يتغيّر بنقل/استحواذ الملكية. غياب القيمة يعني "المضيف = createdBy" —
  // يُطبَّع بطبقة الخدمة (COALESCE)، لا حاجة لالتفاف .get(key, default) الخاص
  // بقواعد Firestore.
  hostId: text('host_id').references(() => users.id),
  // عمودان صريحان مرتَّبان (participantA < participantB) بدل مصفوفة —
  // يفعّلان UNIQUE حقيقياً على الزوج فيمنعان تكرار دردشة خاصة ذرياً على
  // مستوى قاعدة البيانات، بدل الاعتماد على معرّف حتمي محسوب بالعميل.
  participantA: text('participant_a').references(() => users.id),
  participantB: text('participant_b').references(() => users.id),
  membersCount: integer('members_count').notNull().default(0),
  lastMessageAt: bigint('last_message_at', { mode: 'number' }).notNull(),
  lastMessageText: text('last_message_text').notNull().default(''),
  // اختياري فعلاً بالنوع (status?) — يبقى NULL قابلاً، القراءة تُطبِّعه
  // لـ'accepted' غياب القيمة (نفس منطق الواجهة: غياب الحقل = دردشة قديمة
  // أو عامة، تُعامَل كمقبولة).
  status: text('status', { enum: ['pending', 'accepted'] }),
  createdAt: bigint('created_at', { mode: 'number' }).notNull(),
}, (table) => [
  index('chats_community_type_last_message_idx').on(table.communityId, table.type, table.lastMessageAt),
  uniqueIndex('chats_private_pair_unique')
    .on(table.participantA, table.participantB)
    .where(sql`${table.type} = 'private'`),
  // COLLATE "C" إلزامي هنا — الترتيب الافتراضي بقاعدة البيانات (collation
  // محلي/لغوي) لا يطابق [a,b].sort() بجافاسكربت (ترتيب UTF-16 بحت). اكتُشف
  // حياً: نفس الزوج بالضبط أعطى false بالمقارنة الافتراضية وtrue بـCOLLATE
  // "C" — بلا هذا، إنشاء أول دردشة خاصة حقيقية يفشل دائماً بخطأ قيد.
  check(
    'chats_private_pair_ordered',
    sql`${table.participantA} COLLATE "C" < ${table.participantB} COLLATE "C" OR ${table.type} = 'public'`,
  ),
]);

// uid/community_id المكرَّران بفيرستور (لمطابقة الجزء الأخير من مسار المستند
// بقيد collectionGroup) غير لازمين هنا — "دردشاتي بمنتدى X" = JOIN عادي
// chat_members ↔ chats WHERE chats.community_id = ?.
export const chatMembers = pgTable('chat_members', {
  chatId: text('chat_id')
    .notNull()
    .references(() => chats.id, { onDelete: 'cascade' }),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  joinedAt: bigint('joined_at', { mode: 'number' }).notNull(),
  pinned: boolean('pinned').notNull().default(false),
  backgroundUrl: text('background_url'),
  isCoHost: boolean('is_co_host').notNull().default(false),
  coHostInvitePending: boolean('co_host_invite_pending').notNull().default(false),
}, (table) => [
  primaryKey({ columns: [table.chatId, table.userId] }),
  index('chat_members_user_idx').on(table.userId),
]);

export const chatBans = pgTable('chat_bans', {
  chatId: text('chat_id')
    .notNull()
    .references(() => chats.id, { onDelete: 'cascade' }),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  bannedBy: text('banned_by').references(() => users.id, { onDelete: 'set null' }),
  bannedAt: bigint('banned_at', { mode: 'number' }).notNull(),
  bannedUntil: bigint('banned_until', { mode: 'number' }).notNull(),
}, (table) => [
  primaryKey({ columns: [table.chatId, table.userId] }),
]);

export const messages = pgTable('messages', {
  id: text('id').primaryKey(),
  chatId: text('chat_id')
    .notNull()
    .references(() => chats.id, { onDelete: 'cascade' }),
  senderId: text('sender_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  kind: text('kind', { enum: ['text', 'image', 'audio', 'system'] }).notNull(),
  // ChatMessage.text نص دائماً (لا اختياري) — '' لرسائل الصورة/الصوت،
  // مطابقاً لـsendAudioMessage/sendImageMessage اللتين تكتبان text:'' صراحة.
  text: text('text').notNull().default(''),
  imageUrl: text('image_url'),
  audioUrl: text('audio_url'),
  durationSec: integer('duration_sec'),
  replyToId: text('reply_to_id'),
  replyToSenderName: text('reply_to_sender_name'),
  replyToText: text('reply_to_text'),
  createdAt: bigint('created_at', { mode: 'number' }).notNull(),
}, (table) => [
  index('messages_chat_created_idx').on(table.chatId, table.createdAt),
]);
