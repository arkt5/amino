import type { FastifyReply, FastifyRequest } from 'fastify';
import { env } from '../../lib/env.js';
import { unauthorized } from '../../lib/errors.js';
import { getUserFromAccessToken, type AppUser } from './service.js';

declare module 'fastify' {
  interface FastifyRequest {
    user?: AppUser;
  }
}

export function accessCookieName(): string {
  return `${env.SESSION_COOKIE_NAME}_access`;
}

export function refreshCookieName(): string {
  return `${env.SESSION_COOKIE_NAME}_refresh`;
}

/** preHandler يفرض مصادقة صالحة — يُسجَّل صراحة لكل مسار يحتاجها، لا عالمياً. */
export async function authenticate(request: FastifyRequest, _reply: FastifyReply): Promise<void> {
  const token = request.cookies[accessCookieName()];
  if (!token) {
    throw unauthorized('auth/missing-access-token');
  }
  const user = await getUserFromAccessToken(token);
  if (!user) {
    throw unauthorized('auth/invalid-access-token');
  }
  request.user = user;
}
