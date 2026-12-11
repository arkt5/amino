import type { FastifyInstance, FastifyReply } from 'fastify';
import { env } from '../../lib/env.js';
import { badRequest, unauthorized } from '../../lib/errors.js';
import { generateOpaqueToken } from '../../lib/crypto.js';
import { buildGoogleAuthUrl } from '../../lib/googleOAuth.js';
import { handleGoogleCallback } from './google.js';
import { accessCookieName, authenticate, refreshCookieName } from './middleware.js';
import { confirmPasswordReset, requestPasswordReset } from './passwordReset.js';
import {
  changePasswordSchema,
  deleteAccountSchema,
  loginSchema,
  passwordResetConfirmSchema,
  passwordResetRequestSchema,
  registerSchema,
  verifyPasswordSchema,
} from './schema.js';
import {
  changePassword,
  deleteAccount,
  loginUser,
  refreshSession,
  registerUser,
  revokeSession,
  verifyPasswordOnly,
  type SessionTokens,
} from './service.js';

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
};

// الكوكي الحاملة لرمز الرفرش محصورة بمسار /auth/refresh فقط — المتصفح لا
// يرسلها لأي طلب آخر، فتقليل التعرّض للرمز الأخطر (عمره أطول بكثير من
// رمز الوصول) عند أي ثغرة قراءة طلبات على مسارات أخرى.
const REFRESH_COOKIE_PATH = '/auth/refresh';

function setSessionCookies(reply: FastifyReply, session: SessionTokens): void {
  reply.setCookie(accessCookieName(), session.accessToken, {
    ...BASE_COOKIE_OPTIONS,
    expires: new Date(session.accessExpiresAt),
  });
  reply.setCookie(refreshCookieName(), session.refreshToken, {
    ...BASE_COOKIE_OPTIONS,
    path: REFRESH_COOKIE_PATH,
    expires: new Date(session.refreshExpiresAt),
  });
}

function clearSessionCookies(reply: FastifyReply): void {
  reply.clearCookie(accessCookieName(), { path: '/' });
  reply.clearCookie(refreshCookieName(), { path: REFRESH_COOKIE_PATH });
}

const GOOGLE_STATE_COOKIE = 'amino_oauth_state';
const GOOGLE_CALLBACK_PATH = '/auth/google/callback';
const GOOGLE_STATE_TTL_MS = 10 * 60_000;

const strictRateLimitOptions = {
  config: {
    rateLimit: {
      max: env.AUTH_RATE_LIMIT_MAX,
      timeWindow: '1 minute',
    },
  },
};

export async function authRoutes(app: FastifyInstance): Promise<void> {
  app.post('/auth/register', strictRateLimitOptions, async (request, reply) => {
    const parsed = registerSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('auth/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const { user, session } = await registerUser(parsed.data);
    setSessionCookies(reply, session);
    return { user };
  });

  app.post('/auth/login', strictRateLimitOptions, async (request, reply) => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('auth/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const { user, session } = await loginUser(parsed.data);
    setSessionCookies(reply, session);
    return { user };
  });

  app.post('/auth/refresh', async (request, reply) => {
    const refreshToken = request.cookies[refreshCookieName()];
    if (!refreshToken) {
      throw badRequest('auth/missing-refresh-token', 'Missing refresh token');
    }
    const session = await refreshSession(refreshToken);
    setSessionCookies(reply, session);
    return { ok: true };
  });

  app.post('/auth/logout', async (request, reply) => {
    const accessToken = request.cookies[accessCookieName()];
    if (accessToken) {
      await revokeSession(accessToken);
    }
    clearSessionCookies(reply);
    return { ok: true };
  });

  app.get('/auth/me', { preHandler: authenticate }, async (request) => {
    return { user: request.user };
  });

  app.get('/auth/google/start', async (_request, reply) => {
    const state = generateOpaqueToken();
    reply.setCookie(GOOGLE_STATE_COOKIE, state, {
      ...BASE_COOKIE_OPTIONS,
      sameSite: 'lax',
      path: GOOGLE_CALLBACK_PATH,
      maxAge: GOOGLE_STATE_TTL_MS / 1000,
    });
    reply.redirect(buildGoogleAuthUrl(state));
  });

  app.get('/auth/google/callback', async (request, reply) => {
    const query = request.query as { code?: string; state?: string };
    const expectedState = request.cookies[GOOGLE_STATE_COOKIE];
    reply.clearCookie(GOOGLE_STATE_COOKIE, {
      path: GOOGLE_CALLBACK_PATH,
      sameSite: 'lax',
    });

    if (!query.code || !query.state || !expectedState || query.state !== expectedState) {
      throw unauthorized('auth/google-invalid-state', 'Invalid or expired OAuth state');
    }

    const { session } = await handleGoogleCallback(query.code);
    setSessionCookies(reply, session);
    reply.redirect(env.CORS_ORIGIN);
  });

  // رد موحَّد {ok:true} دائماً بغض النظر عن وجود الحساب — منع enumeration،
  // انظر requestPasswordReset لتفاصيل التطبيع الزمني أيضاً.
  app.post('/auth/password-reset/request', strictRateLimitOptions, async (request) => {
    const parsed = passwordResetRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('auth/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    await requestPasswordReset(parsed.data.email);
    return { ok: true };
  });

  app.post('/auth/password-reset/confirm', strictRateLimitOptions, async (request) => {
    const parsed = passwordResetConfirmSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('auth/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    await confirmPasswordReset(parsed.data.token, parsed.data.newPassword);
    return { ok: true };
  });

  app.post('/auth/change-password', { ...strictRateLimitOptions, preHandler: authenticate }, async (request) => {
    const parsed = changePasswordSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('auth/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    const accessToken = request.cookies[accessCookieName()]!;
    await changePassword(request.user!.uid, accessToken, parsed.data.currentPassword, parsed.data.newPassword);
    return { ok: true };
  });

  app.delete('/auth/account', { ...strictRateLimitOptions, preHandler: authenticate }, async (request, reply) => {
    const parsed = deleteAccountSchema.safeParse(request.body ?? {});
    if (!parsed.success) {
      throw badRequest('auth/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    await deleteAccount(request.user!.uid, parsed.data.currentPassword);
    clearSessionCookies(reply);
    return { ok: true };
  });

  // يطابق authService.reauthenticateCurrentUser لحسابات كلمة المرور — تحقق
  // بلا تغيير، تستهلكه LogoutPage.tsx (تسجيل خروج بتأكيد هوية).
  app.post('/auth/verify-password', { preHandler: authenticate }, async (request) => {
    const parsed = verifyPasswordSchema.safeParse(request.body);
    if (!parsed.success) {
      throw badRequest('auth/invalid-input', parsed.error.issues[0]?.message ?? 'Invalid input');
    }
    await verifyPasswordOnly(request.user!.uid, parsed.data.password);
    return { ok: true };
  });
}
