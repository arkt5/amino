import type { FastifyInstance } from 'fastify';
import { authenticate } from '../auth/middleware.js';
import { badRequest, notFound } from '../../lib/errors.js';
import { getChannel } from '../../realtime/channel.js';
import { openSseStream } from '../../realtime/stream.js';
import { authenticateIfPresent } from './optionalAuth.js';
import { assertCanReadChat } from './readAccess.js';
import { getMembership, getMembersPage, getMembersPreview, updateMembership } from './chatMembers.js';
import { joinChat, leaveChat } from './membership.js';
import { getMyChatsInCommunity } from './myChats.js';
import {
  acceptCoHostInvite,
  banMember,
  claimOwnership,
  declineCoHostInvite,
  getActiveBan,
  inviteCoHost,
  kickMember,
  removeCoHost,
  setChatHost,
} from './ownership.js';
import {
  assertCanReadMessages,
  chatMessagesChannelKey,
  deleteMessage,
  getLatestMessages,
  getOlderMessages,
  sendAudioMessage,
  sendImageMessage,
  sendMessage,
} from './messages.js';
import { acceptChatRequest, createPrivateChat, leavePrivateChatWithNotice } from './privateChat.js';
import {
  banMemberSchema,
  chatMembersPageQuerySchema,
  createChatSchema,
  createPrivateChatSchema,
  leaveWithNoticeSchema,
  olderMessagesQuerySchema,
  publicChatsPageQuerySchema,
  sendMediaMessageSchema,
  sendMessageSchema,
  setChatHostSchema,
  updateChatMembershipSchema,
  updateChatSchema,
} from './schema.js';
import { createPublicChat, deleteChat, getChat, getPublicChatsPage, updateChat } from './service.js';

export async function chatRoutes(app: FastifyInstance): Promise<void> {
  app.post('/communities/:communityId/chats', { preHandler: authenticate }, async (request, reply) => {
    const { communityId } = request.params as { communityId: string };
    const parsed = createChatSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('chat/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const chat = await createPublicChat(communityId, request.user!.uid, parsed.data);
    reply.status(201);
    return { chat };
  });

  app.get('/communities/:communityId/chats', async (request) => {
    const { communityId } = request.params as { communityId: string };
    const parsed = publicChatsPageQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      throw badRequest('chat/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const page = await getPublicChatsPage(communityId, parsed.data.cursor ?? null, parsed.data.pageSize);
    return page;
  });

  app.get('/chats/:chatId', { preHandler: authenticateIfPresent }, async (request) => {
    const { chatId } = request.params as { chatId: string };
    const chat = await getChat(chatId);
    if (!chat) {
      throw notFound('chat/not-found', 'Chat not found');
    }
    await assertCanReadChat(chat, request.user?.uid);
    return { chat };
  });

  app.patch('/chats/:chatId', { preHandler: authenticate }, async (request) => {
    const { chatId } = request.params as { chatId: string };
    const parsed = updateChatSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('chat/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    await updateChat(chatId, request.user!.uid, parsed.data);
    return { ok: true };
  });

  app.delete('/chats/:chatId', { preHandler: authenticate }, async (request) => {
    const { chatId } = request.params as { chatId: string };
    await deleteChat(chatId, request.user!.uid);
    return { ok: true };
  });

  app.post('/chats/:chatId/join', { preHandler: authenticate }, async (request) => {
    const { chatId } = request.params as { chatId: string };
    await joinChat(chatId, request.user!.uid);
    return { ok: true };
  });

  app.post('/chats/:chatId/leave', { preHandler: authenticate }, async (request) => {
    const { chatId } = request.params as { chatId: string };
    await leaveChat(chatId, request.user!.uid);
    return { ok: true };
  });

  app.post('/chats/:chatId/messages', { preHandler: authenticate }, async (request, reply) => {
    const { chatId } = request.params as { chatId: string };
    const parsed = sendMessageSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('chat/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const message = await sendMessage(chatId, request.user!.uid, parsed.data);
    reply.status(201);
    return { message };
  });

  app.post('/chats/:chatId/messages/image', { preHandler: authenticate }, async (request, reply) => {
    const { chatId } = request.params as { chatId: string };
    const parsed = sendMediaMessageSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('chat/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const message = await sendImageMessage(chatId, request.user!.uid, parsed.data);
    reply.status(201);
    return { message };
  });

  app.post('/chats/:chatId/messages/audio', { preHandler: authenticate }, async (request, reply) => {
    const { chatId } = request.params as { chatId: string };
    const parsed = sendMediaMessageSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('chat/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const message = await sendAudioMessage(chatId, request.user!.uid, parsed.data);
    reply.status(201);
    return { message };
  });

  app.delete('/chats/:chatId/messages/:messageId', { preHandler: authenticate }, async (request) => {
    const { chatId, messageId } = request.params as { chatId: string; messageId: string };
    await deleteMessage(chatId, messageId, request.user!.uid);
    return { ok: true };
  });

  app.get('/chats/:chatId/messages/older', { preHandler: authenticate }, async (request) => {
    const { chatId } = request.params as { chatId: string };
    const parsed = olderMessagesQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      throw badRequest('chat/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const items = await getOlderMessages(chatId, request.user!.uid, parsed.data.beforeCreatedAt, parsed.data.pageSize);
    return { messages: items };
  });

  // يستبدل chatService.subscribeToMessages (onSnapshot) — مستمع واحد لكل
  // غرفة نشطة (القسم ١ من CLAUDE.md). الحالة الابتدائية هنا محتوى فعلي (آخر
  // ٥٠ رسالة)، لا إشارة فقط — القناة الأثقل بيانياً بالمشروع، إعادة الجلب
  // الكامل REST عند كل رسالة كانت ستكون مكلفة لدردشة نشطة.
  app.get('/chats/:chatId/messages/stream', { preHandler: authenticate }, async (request, reply) => {
    const { chatId } = request.params as { chatId: string };
    const userId = request.user!.uid;
    // إلزامي التحقق قبل hijack — بعده لا يقدر معالج الأخطاء العام إرسال رد
    // JSON طبيعي (الرد أصبح تدفّق SSE جزئياً بالفعل).
    await assertCanReadMessages(chatId, userId);

    const send = openSseStream(request, reply);
    const initial = await getLatestMessages(chatId, userId, 50);
    send('initial', initial);
    const unsubscribe = getChannel(chatMessagesChannelKey(chatId)).subscribe(send);
    request.raw.on('close', unsubscribe);
  });

  app.post('/communities/:communityId/private-chats', { preHandler: authenticate }, async (request, reply) => {
    const { communityId } = request.params as { communityId: string };
    const parsed = createPrivateChatSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('chat/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const chat = await createPrivateChat(communityId, request.user!.uid, parsed.data.targetId, parsed.data.firstMessageText);
    reply.status(201);
    return { chat };
  });

  app.post('/chats/:chatId/accept-request', { preHandler: authenticate }, async (request) => {
    const { chatId } = request.params as { chatId: string };
    await acceptChatRequest(chatId, request.user!.uid);
    return { ok: true };
  });

  app.post('/chats/:chatId/leave-with-notice', { preHandler: authenticate }, async (request) => {
    const { chatId } = request.params as { chatId: string };
    const parsed = leaveWithNoticeSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('chat/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    await leavePrivateChatWithNotice(chatId, request.user!.uid, parsed.data.systemText);
    return { ok: true };
  });

  app.get('/chats/:chatId/membership', { preHandler: authenticate }, async (request) => {
    const { chatId } = request.params as { chatId: string };
    const membership = await getMembership(chatId, request.user!.uid);
    return { membership };
  });

  app.patch('/chats/:chatId/membership', { preHandler: authenticate }, async (request) => {
    const { chatId } = request.params as { chatId: string };
    const parsed = updateChatMembershipSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('chat/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    await updateMembership(chatId, request.user!.uid, parsed.data);
    return { ok: true };
  });

  app.get('/chats/:chatId/members/preview', { preHandler: authenticateIfPresent }, async (request) => {
    const { chatId } = request.params as { chatId: string };
    const chat = await getChat(chatId);
    if (!chat) {
      throw notFound('chat/not-found', 'Chat not found');
    }
    await assertCanReadChat(chat, request.user?.uid);
    const members = await getMembersPreview(chatId);
    return { members };
  });

  app.get('/chats/:chatId/members', { preHandler: authenticateIfPresent }, async (request) => {
    const { chatId } = request.params as { chatId: string };
    const chat = await getChat(chatId);
    if (!chat) {
      throw notFound('chat/not-found', 'Chat not found');
    }
    await assertCanReadChat(chat, request.user?.uid);
    const parsed = chatMembersPageQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      throw badRequest('chat/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const page = await getMembersPage(chatId, parsed.data.cursor ?? null, parsed.data.pageSize);
    return page;
  });

  app.get('/communities/:communityId/my-chats', { preHandler: authenticate }, async (request) => {
    const { communityId } = request.params as { communityId: string };
    const result = await getMyChatsInCommunity(request.user!.uid, communityId);
    return result;
  });

  app.post('/chats/:chatId/host', { preHandler: authenticate }, async (request) => {
    const { chatId } = request.params as { chatId: string };
    const parsed = setChatHostSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('chat/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    await setChatHost(chatId, request.user!.uid, parsed.data.newHostId);
    return { ok: true };
  });

  app.post('/chats/:chatId/claim-ownership', { preHandler: authenticate }, async (request) => {
    const { chatId } = request.params as { chatId: string };
    await claimOwnership(chatId, request.user!.uid);
    return { ok: true };
  });

  app.post('/chats/:chatId/co-hosts/:userId/invite', { preHandler: authenticate }, async (request) => {
    const { chatId, userId } = request.params as { chatId: string; userId: string };
    await inviteCoHost(chatId, request.user!.uid, userId);
    return { ok: true };
  });

  app.post('/chats/:chatId/co-hosts/accept', { preHandler: authenticate }, async (request) => {
    const { chatId } = request.params as { chatId: string };
    await acceptCoHostInvite(chatId, request.user!.uid);
    return { ok: true };
  });

  app.post('/chats/:chatId/co-hosts/decline', { preHandler: authenticate }, async (request) => {
    const { chatId } = request.params as { chatId: string };
    await declineCoHostInvite(chatId, request.user!.uid);
    return { ok: true };
  });

  app.delete('/chats/:chatId/co-hosts/:userId', { preHandler: authenticate }, async (request) => {
    const { chatId, userId } = request.params as { chatId: string; userId: string };
    await removeCoHost(chatId, request.user!.uid, userId);
    return { ok: true };
  });

  app.post('/chats/:chatId/members/:userId/kick', { preHandler: authenticate }, async (request) => {
    const { chatId, userId } = request.params as { chatId: string; userId: string };
    await kickMember(chatId, request.user!.uid, userId);
    return { ok: true };
  });

  app.post('/chats/:chatId/members/:userId/ban', { preHandler: authenticate }, async (request) => {
    const { chatId, userId } = request.params as { chatId: string; userId: string };
    const parsed = banMemberSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('chat/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    await banMember(chatId, request.user!.uid, userId, parsed.data.hours);
    return { ok: true };
  });

  app.get('/chats/:chatId/members/:userId/ban', { preHandler: authenticate }, async (request) => {
    const { chatId, userId } = request.params as { chatId: string; userId: string };
    const ban = await getActiveBan(chatId, userId);
    return { ban };
  });
}
