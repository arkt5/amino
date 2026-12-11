import { bigint, index, integer, jsonb, pgTable, primaryKey, text } from 'drizzle-orm/pg-core';
import { communities } from './communities.js';
import { users } from './users.js';

export interface PollOptionColumn {
  id: string;
  text: string;
  imageUrl?: string;
}

export type BlogBlockColumn =
  | { kind: 'paragraph'; align?: 'left' | 'center' | 'right'; spans: { text: string; bold?: boolean; italic?: boolean }[] }
  | { kind: 'image'; url: string };

// أربعة أنواع بجدول واحد (image|question|poll|blog) — مطابقاً لتصميم
// Firestore الأصلي (مجموعة واحدة بحقل type)، الحقول الخاصة بكل نوع اختيارية.
// PostEntity بالواجهة يحمل title/description/imageUrls/options/optionVotes/blocks
// كقيم حاضرة دائماً (لا اختيارية بالنوع — فارغة لغير نوعها)، نفس نمط NOT
// NULL DEFAULT الذي صُحِّح بالدفعتين ٦أ/٧أ لأسباب مماثلة.
export const posts = pgTable('posts', {
  id: text('id').primaryKey(),
  communityId: text('community_id')
    .notNull()
    .references(() => communities.id, { onDelete: 'cascade' }),
  type: text('type', { enum: ['image', 'question', 'poll', 'blog'] }).notNull(),
  authorId: text('author_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  title: text('title').notNull().default(''),
  description: text('description').notNull().default(''),
  imageUrls: jsonb('image_urls').$type<string[]>().notNull().default([]),
  bgColorKey: text('bg_color_key'),
  // كانت مكتوبة خطأً كـstring[] — الخيارات كائنات {id,text,imageUrl?} لا
  // نصوصاً خاماً (PollOption بـpost.types.ts)، اكتُشف بمراجعة الخدمة الفعلية
  // قبل البناء (نفس درس الدفعتين ٦أ/٧أ).
  options: jsonb('options').$type<PollOptionColumn[]>().notNull().default([]),
  optionVotes: jsonb('option_votes').$type<Record<string, number>>().notNull().default({}),
  votesTotal: integer('votes_total').notNull().default(0),
  endsAt: bigint('ends_at', { mode: 'number' }),
  blocks: jsonb('blocks').$type<BlogBlockColumn[]>().notNull().default([]), // نفس العقد البنيوي بالواجهة، بلا HTML مخزَّن
  coverUrl: text('cover_url'),
  likesCount: integer('likes_count').notNull().default(0),
  commentsCount: integer('comments_count').notNull().default(0),
  createdAt: bigint('created_at', { mode: 'number' }).notNull(),
}, (table) => [
  index('posts_likes_created_idx').on(table.likesCount, table.createdAt),
  index('posts_community_created_idx').on(table.communityId, table.createdAt),
]);

export const comments = pgTable('comments', {
  id: text('id').primaryKey(),
  postId: text('post_id')
    .notNull()
    .references(() => posts.id, { onDelete: 'cascade' }),
  authorId: text('author_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  text: text('text').notNull(),
  createdAt: bigint('created_at', { mode: 'number' }).notNull(),
}, (table) => [
  index('comments_post_created_idx').on(table.postId, table.createdAt),
]);

// counterRefId (حيلة ربط تعليق عشوائي المعرّف بعدّاد داخل قاعدة إعلانية
// بفيرستور) غير لازم هنا — معاملة SQL واحدة (INSERT comment + UPDATE
// posts.comments_count) تكفي.
export const postLikes = pgTable('post_likes', {
  postId: text('post_id')
    .notNull()
    .references(() => posts.id, { onDelete: 'cascade' }),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  likedAt: bigint('liked_at', { mode: 'number' }).notNull(),
}, (table) => [
  primaryKey({ columns: [table.postId, table.userId] }),
]);

export const postSaves = pgTable('post_saves', {
  postId: text('post_id')
    .notNull()
    .references(() => posts.id, { onDelete: 'cascade' }),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  savedAt: bigint('saved_at', { mode: 'number' }).notNull(),
}, (table) => [
  primaryKey({ columns: [table.postId, table.userId] }),
]);

export const postPollVotes = pgTable('post_poll_votes', {
  postId: text('post_id')
    .notNull()
    .references(() => posts.id, { onDelete: 'cascade' }),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  optionId: text('option_id').notNull(),
  votedAt: bigint('voted_at', { mode: 'number' }).notNull(),
}, (table) => [
  primaryKey({ columns: [table.postId, table.userId] }), // معرّف الوثيقة=postId بفيرستور ⇒ صوت واحد فقط، مطابَق هنا بالمفتاح المركّب
]);
