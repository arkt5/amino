import { z } from 'zod';

// الثوابت مطابقة لـfeatures/posts/types/post.types.ts حرفياً.
export const QUESTION_BG_KEYS = ['accent', 'badge-blue', 'success', 'gold', 'warning', 'danger', 'elevated'] as const;
export const POLL_DURATION_DAYS = [1, 3, 7, 14, 30] as const;

const pollOptionSchema = z.object({
  id: z.string().trim().min(1),
  text: z.string().trim().min(1).max(100),
  imageUrl: z.string().trim().min(1).max(2000).optional(),
});

const pollOptionsSchema = z.array(pollOptionSchema).min(2).max(10).superRefine((options, ctx) => {
  const seenIds = new Set<string>();
  const reservedIds = new Set(['__proto__', 'constructor', 'prototype']);

  options.forEach((option, index) => {
    if (reservedIds.has(option.id)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [index, 'id'],
        message: `Poll option id "${option.id}" is reserved`,
      });
    }
    if (seenIds.has(option.id)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [index, 'id'],
        message: `Duplicate poll option id "${option.id}"`,
      });
    }
    seenIds.add(option.id);
  });
});

const blogSpanSchema = z.object({
  text: z.string().max(5000),
  bold: z.boolean().optional(),
  italic: z.boolean().optional(),
});

const blogBlockSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('paragraph'),
    align: z.enum(['left', 'center', 'right']).optional(),
    spans: z.array(blogSpanSchema),
  }),
  z.object({ kind: z.literal('image'), url: z.string().trim().min(1).max(2000) }),
]);

export const createPostSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('image'),
    title: z.string().trim().min(1).max(120),
    imageUrls: z.array(z.string().trim().min(1)).min(1).max(10),
  }),
  z.object({
    type: z.literal('question'),
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().max(2000),
    imageUrls: z.array(z.string().trim().min(1)).max(10),
    bgColorKey: z.enum(QUESTION_BG_KEYS).optional(),
  }),
  z.object({
    type: z.literal('poll'),
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().max(2000),
    options: pollOptionsSchema,
    durationDays: z.number().refine((d) => (POLL_DURATION_DAYS as readonly number[]).includes(d), {
      message: 'Invalid poll duration',
    }),
  }),
  z.object({
    type: z.literal('blog'),
    title: z.string().trim().min(1).max(120),
    coverUrl: z.string().trim().max(2000).optional(),
    blocks: z.array(blogBlockSchema).min(1).max(200),
  }),
]);

export const postsPageQuerySchema = z.object({
  mode: z.enum(['latest', 'featured']).default('latest'),
  cursorCreatedAt: z.coerce.number().int().optional(),
  cursorLikesCount: z.coerce.number().int().optional(),
  pageSize: z.coerce.number().int().positive().max(100).optional(),
});

export const cursorQuerySchema = z.object({
  cursor: z.coerce.number().int().optional(),
  pageSize: z.coerce.number().int().positive().max(100).optional(),
});

export const myPostStatesQuerySchema = z.object({
  postIds: z.string().trim().min(1),
  pollPostIds: z.string().trim().optional(),
});

export const postLikersQuerySchema = z.object({
  max: z.coerce.number().int().positive().max(100).optional(),
});

export const votePollSchema = z.object({
  optionId: z.string().trim().min(1),
});

export const addCommentSchema = z.object({
  text: z.string().trim().min(1).max(1000),
});

export const compoundCursorSchema = z
  .string()
  .trim()
  .min(1)
  .refine(
    (val: string) => {
      const idx = val.indexOf('_');
      if (idx === -1) {
        if (!/^\d+$/.test(val)) return false;
        const num = Number(val);
        return Number.isSafeInteger(num) && num > 0;
      }
      const tsStr = val.substring(0, idx);
      const idStr = val.substring(idx + 1);
      if (!/^\d+$/.test(tsStr)) return false;
      const num = Number(tsStr);
      if (!Number.isSafeInteger(num) || num <= 0) return false;
      return idStr.length > 0 && !/\s/.test(idStr) && idStr.length <= 128;
    },
    { message: 'Invalid cursor format' },
  );

export const memberPostsParamsSchema = z.object({
  communityId: z.string().trim().min(1),
  userId: z.string().trim().min(1),
});

export const memberPostsQuerySchema = z.object({
  cursor: compoundCursorSchema.optional(),
  pageSize: z.coerce.number().int().positive().max(100).optional(),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type PostsPageQueryInput = z.infer<typeof postsPageQuerySchema>;
export type MemberPostsParamsInput = z.infer<typeof memberPostsParamsSchema>;
export type MemberPostsQueryInput = z.infer<typeof memberPostsQuerySchema>;


