import { z } from 'zod';

// يطابق CreateChatInput بالواجهة (features/chat/types/chat.types.ts) —
// كل الحقول اختيارية عدا الاسم (بايو/غلاف/أيقونة قد تُضاف لاحقاً بالتعديل).
export const createChatSchema = z.object({
  name: z.string().trim().min(1).max(100),
  bio: z.string().trim().max(500).optional(),
  coverUrl: z.string().trim().max(2000).optional(),
  iconUrl: z.string().trim().max(2000).optional(),
});

export const updateChatSchema = createChatSchema;

export const publicChatsPageQuerySchema = z.object({
  cursor: z.coerce.number().int().optional(),
  pageSize: z.coerce.number().int().positive().max(100).optional(),
});

const replyToSchema = z
  .object({
    id: z.string().trim().min(1),
    senderName: z.string().trim().max(100).default(''),
    text: z.string().trim().max(200),
  })
  .optional();

export const sendMessageSchema = z.object({
  text: z.string().trim().min(1).max(5000),
  replyTo: replyToSchema,
});

export const sendMediaMessageSchema = z.object({
  url: z.string().trim().min(1).max(2000),
  previewText: z.string().trim().min(1).max(200),
  replyTo: replyToSchema,
  // audioMessage فقط — إلزامي هناك، غير مستخدَم لرسالة الصورة.
  durationSec: z.coerce.number().int().nonnegative().optional(),
});

export const olderMessagesQuerySchema = z.object({
  beforeCreatedAt: z.coerce.number().int(),
  pageSize: z.coerce.number().int().positive().max(100).optional(),
});

export const createPrivateChatSchema = z.object({
  targetId: z.string().trim().min(1),
  firstMessageText: z.string().trim().max(5000).optional(),
});

export const leaveWithNoticeSchema = z.object({
  systemText: z.string().trim().min(1).max(500),
});

export const updateChatMembershipSchema = z.object({
  pinned: z.boolean().optional(),
  backgroundUrl: z.string().trim().max(2000).optional(),
});

export const chatMembersPageQuerySchema = z.object({
  cursor: z.coerce.number().int().optional(),
  pageSize: z.coerce.number().int().positive().max(100).optional(),
});

export const setChatHostSchema = z.object({
  newHostId: z.string().trim().min(1),
});

export const banMemberSchema = z.object({
  hours: z.coerce.number().int().positive().max(720),
});

export type CreateChatInput = z.infer<typeof createChatSchema>;
export type SetChatHostInput = z.infer<typeof setChatHostSchema>;
export type BanMemberInput = z.infer<typeof banMemberSchema>;
export type CreatePrivateChatInput = z.infer<typeof createPrivateChatSchema>;
export type LeaveWithNoticeInput = z.infer<typeof leaveWithNoticeSchema>;
export type UpdateChatMembershipInput = z.infer<typeof updateChatMembershipSchema>;
export type ChatMembersPageQueryInput = z.infer<typeof chatMembersPageQuerySchema>;
export type PublicChatsPageQueryInput = z.infer<typeof publicChatsPageQuerySchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type SendMediaMessageInput = z.infer<typeof sendMediaMessageSchema>;
export type OlderMessagesQueryInput = z.infer<typeof olderMessagesQuerySchema>;
