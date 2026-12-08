import { z } from 'zod';

// يطابق CreateCommunityInput بالواجهة (features/communities/types/communities.types.ts)
// حرفياً — iconUrl إلزامي (يُرفع عبر Cloudinary قبل الإنشاء)، لا قيد على
// قيم typeId هنا لأن قواعد Firestore الحالية لم تفرض قائمة مغلقة أصلاً
// (راجعت security-spec.md قسم ٥ — الشرط الوحيد وقت الإنشاء هو createdBy).
export const createCommunitySchema = z.object({
  name: z.string().trim().min(1).max(100),
  typeId: z.string().trim().min(1),
  iconUrl: z.string().trim().min(1),
  coverUrl: z.string().trim().min(1).optional(),
  description: z.string().trim().max(2000).default(''),
  rules: z.string().trim().max(5000).optional(),
});

export const searchCommunitiesSchema = z.object({
  q: z.string().trim().min(1).max(100),
});

// يطابق CommunityProfileUpdates بالواجهة (communityXpService.ts) — كل حقل
// اختياري ويقبل null صراحة (يمسح القيمة)، تحديث جزئي حقيقي لا استبدال كامل.
export const communityProfileUpdateSchema = z.object({
  nickname: z.string().trim().max(50).nullable().optional(),
  avatarUrl: z.string().trim().max(2000).nullable().optional(),
  bannerUrl: z.string().trim().max(2000).nullable().optional(),
  bio: z.string().trim().max(500).nullable().optional(),
});

export const membersPageQuerySchema = z.object({
  cursor: z.string().trim().min(1).optional(),
  pageSize: z.coerce.number().int().positive().max(100).optional(),
});

export const followIdsQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(100).optional(),
});

export const newMembersQuerySchema = z.object({
  pageSize: z.coerce.number().int().positive().max(50).optional(),
});

export const wallParamsSchema = z.object({
  id: z.string().trim().min(1).optional(),
  communityId: z.string().trim().min(1).optional(),
  userId: z.string().trim().min(1),
}).refine((data) => Boolean(data.id || data.communityId), {
  message: 'Community ID is required',
});

export const wallCommentParamsSchema = z.object({
  id: z.string().trim().min(1).optional(),
  communityId: z.string().trim().min(1).optional(),
  userId: z.string().trim().min(1),
  commentId: z.string().trim().min(1),
}).refine((data) => Boolean(data.id || data.communityId), {
  message: 'Community ID is required',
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

export const addWallCommentSchema = z.object({
  text: z.string().trim().min(1).max(1000),
});

export const wallQuerySchema = z.object({
  cursor: compoundCursorSchema.optional(),
  pageSize: z.coerce.number().int().positive().max(100).optional(),
});


export type CreateCommunityInput = z.infer<typeof createCommunitySchema>;
export type SearchCommunitiesInput = z.infer<typeof searchCommunitiesSchema>;
export type CommunityProfileUpdateInput = z.infer<typeof communityProfileUpdateSchema>;
export type MembersPageQueryInput = z.infer<typeof membersPageQuerySchema>;
export type FollowIdsQueryInput = z.infer<typeof followIdsQuerySchema>;
export type WallParamsInput = z.infer<typeof wallParamsSchema>;
export type WallCommentParamsInput = z.infer<typeof wallCommentParamsSchema>;
export type AddWallCommentInput = z.infer<typeof addWallCommentSchema>;
export type WallQueryInput = z.infer<typeof wallQuerySchema>;

