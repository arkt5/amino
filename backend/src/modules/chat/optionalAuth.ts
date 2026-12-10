import type { FastifyReply, FastifyRequest } from 'fastify';
import { accessCookieName } from '../auth/middleware.js';
import { getUserFromAccessToken } from '../auth/service.js';

export async function authenticateIfPresent(request: FastifyRequest, _reply: FastifyReply): Promise<void> {
  const token = request.cookies[accessCookieName()];
  if (!token) return;

  const user = await getUserFromAccessToken(token);
  if (user) request.user = user;
}
