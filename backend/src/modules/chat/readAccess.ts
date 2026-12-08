import { notFound } from '../../lib/errors';
import { getMembership } from './chatMembers';
import type { ChatResponse } from './service';

export async function assertCanReadChat(chat: ChatResponse, userId?: string): Promise<void> {
  if (chat.type === 'public') return;

  if (
    userId &&
    (chat.participants?.includes(userId) || (await getMembership(chat.id, userId)))
  ) {
    return;
  }

  throw notFound('chat/not-found', 'Chat not found');
}
