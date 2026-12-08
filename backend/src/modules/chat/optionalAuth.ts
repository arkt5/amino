import type { FastifyReply, FastifyRequest } from 'fastify';
import { accessCookieName } from '../auth/middleware';
import { getUserFromAccessToken } from '../auth/service';

export async function authenticateIfPresent(request: FastifyRequest, _reply: FastifyReply): Promise<void> {
  const token = request.cookies[accessCookieName()];
  if (!token) return;

  const user = await getUserFromAccessToken(token);
  if (user) request.user = user;
}
