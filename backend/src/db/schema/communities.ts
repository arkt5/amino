import { bigint, index, integer, pgTable, primaryKey, text } from 'drizzle-orm/pg-core';
import { users } from './users.js';

export const communities = pgTable('communities', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  // مطابق لـfeatures/communities/services/communitiesService.ts فعلياً — راجعت
  // توقيعات الخدمة الحقيقية بالدفعة ٦ فاكتشفت أن مخطّط الدفعة ٢ كان ناقصاً
  // هذه الحقول (بُني قبل قراءة الخدمات الفعلية بتفصيل). nameLower مفهرس
  // للبحث بالبادئة (globalCommunitiesService.searchCommunities).
  nameLower: text('name_lower').notNull(),
  typeId: text('type_id').notNull(),
  description: text('description').notNull().default(''),
  rules: text('rules').notNull().default(''),
  // عمود واحد يكفي — كان Firestore يكتب language وlocale معاً بنفس القيمة
  // حرفياً (تكرار زائد وقت الكتابة، globalCommunitiesService يقرأ `locale
  // || language` فقط). القيمة تُعاد بالاسمين معاً بطبقة API لمطابقة
  // CommunityEntity الحالي بالواجهة، بلا تخزين مكرَّر.
  language: text('language').notNull(),
  iconUrl: text('icon_url'),
  coverUrl: text('cover_url'),
  createdBy: text('created_by')
    .notNull()
    .references(() => users.id),
  membersCount: integer('members_count').notNull().default(0),
  createdAt: bigint('created_at', { mode: 'number' }).notNull(),
  updatedAt: bigint('updated_at', { mode: 'number' }).notNull(),
}, (table) => [
  index('communities_name_lower_idx').on(table.nameLower),
]);

// مصدر الحقيقة الوحيد للأدوار — منفصل عن العضوية عمداً (نفس سبب فيرستور:
// منع عضو من ترقية نفسه عبر تعديل سجل عضويته الخاص). التفويض هنا endpoint
// إداري خادمي فقط، لا حاجة لخدعة get()/getAfter() التي كانت لازمة بقواعد
// Firestore الإعلانية.
export const communityRoles = pgTable('community_roles', {
  communityId: text('community_id')
    .notNull()
    .references(() => communities.id, { onDelete: 'cascade' }),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  role: text('role', { enum: ['owner', 'curator', 'member'] }).notNull(),
}, (table) => [
  primaryKey({ columns: [table.communityId, table.userId] }),
]);

// يستبدل users/{uid}/memberships/{communityId} — كان يُستعلَم عنه بـcollectionGroup
// لأجل "من أعضاء هذا المنتدى؟"؛ هنا WHERE community_id = ? عادي بلا حاجة لحقل uid
// مكرَّر (كان لازماً بفيرستور فقط لمطابقة الجزء الأخير من مسار المستند).
export const communityMemberships = pgTable('community_memberships', {
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  communityId: text('community_id')
    .notNull()
    .references(() => communities.id, { onDelete: 'cascade' }),
  xp: integer('xp').notNull().default(0),
  level: integer('level').notNull().default(1),
  // بروفايل محلي بهذا المنتدى تحديداً — منفصل عن بروفايل المستخدم العام
  // (core/services/communityXpService.ts: updateCommunityProfile). لا عمود
  // role هنا عمداً — community_roles أعلاه مصدر الحقيقة الوحيد، بالضبط
  // كما بالتصميم الأصلي (منع ترقية الذات)؛ نوع CommunityMembershipEntity
  // بالواجهة يحمل role كحقل عرض فقط غير موثوق للتفويض، فطبقة API تجلبه من
  // community_roles وقت القراءة بدل تخزينه هنا.
  nickname: text('nickname'),
  avatarUrl: text('avatar_url'),
  bannerUrl: text('banner_url'),
  bio: text('bio'),
  // يبدأ ٠ ولا يُزاد بأي مسار كتابة حالي بالواجهة — معروض فقط (CommunityMemberProfilePage)،
  // ميزة مستقبلية غير مفعّلة، منقول كما هو للحفاظ على تطابق العقد الحالي بلا سلوك جديد.
  popularity: integer('popularity').notNull().default(0),
  followersCount: integer('followers_count').notNull().default(0),
  followingCount: integer('following_count').notNull().default(0),
  joinedAt: bigint('joined_at', { mode: 'number' }).notNull(),
}, (table) => [
  primaryKey({ columns: [table.userId, table.communityId] }),
  index('community_memberships_community_joined_idx').on(table.communityId, table.joinedAt),
]);

// يستبدل communityFollowing/communityFollowers الفرعيتين تحت كل عضوية —
// نفس منطق userFollows العام، محصور بمنتدى واحد إضافياً.
export const communityFollows = pgTable('community_follows', {
  followerId: text('follower_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  followedId: text('followed_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  communityId: text('community_id')
    .notNull()
    .references(() => communities.id, { onDelete: 'cascade' }),
  createdAt: bigint('created_at', { mode: 'number' }).notNull(),
}, (table) => [
  primaryKey({ columns: [table.followerId, table.followedId, table.communityId] }),
  index('community_follows_followed_idx').on(table.followedId, table.communityId),
]);

export const communityMemberWallComments = pgTable('community_member_wall_comments', {
  id: text('id').primaryKey(),
  communityId: text('community_id')
    .notNull()
    .references(() => communities.id, { onDelete: 'cascade' }),
  profileUserId: text('profile_user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  authorId: text('author_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  text: text('text').notNull(),
  createdAt: bigint('created_at', { mode: 'number' }).notNull(),
}, (table) => [
  index('wall_comments_community_profile_created_idx').on(table.communityId, table.profileUserId, table.createdAt),
]);

