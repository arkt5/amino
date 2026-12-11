import { env } from './env.js';
import { badRequest } from './errors.js';

const AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
const USERINFO_ENDPOINT = 'https://openidconnect.googleapis.com/v1/userinfo';

function assertConfigured(): void {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.GOOGLE_REDIRECT_URI) {
    throw badRequest('auth/google-not-configured', 'Google OAuth is not configured on this server');
  }
}

/**
 * بلا prompt=select_account هنا عمداً — هذا تدفّق الدخول العادي، يجب أن يبقى
 * خفيف الاحتكاك (Google SSO الصامت إن كان المستخدم مسجَّلاً بمتصفحه أصلاً).
 * إجبار اختيار الحساب مطلوب فقط لتدفّق إعادة المصادقة الواعية (إجراءات
 * حسّاسة كحذف الحساب) — غير مبني بعد، سيُضاف endpoint منفصل عند بنائه
 * (انظر docs/backend-migration.md قسم ٦ لتبرير الفصل).
 */
export function buildGoogleAuthUrl(state: string): string {
  assertConfigured();
  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: env.GOOGLE_REDIRECT_URI,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    access_type: 'online',
  });
  return `${AUTH_ENDPOINT}?${params.toString()}`;
}

interface GoogleTokenResponse {
  access_token: string;
}

export async function exchangeCodeForAccessToken(code: string): Promise<string> {
  assertConfigured();
  const res = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: env.GOOGLE_REDIRECT_URI,
      grant_type: 'authorization_code',
    }),
  });
  if (!res.ok) {
    throw badRequest('auth/google-token-exchange-failed', 'Failed to exchange Google authorization code');
  }
  const data = (await res.json()) as GoogleTokenResponse;
  return data.access_token;
}

export interface GoogleProfile {
  email: string;
  emailVerified: boolean;
  name: string;
}

interface GoogleUserinfoResponse {
  email?: string;
  email_verified?: boolean;
  name?: string;
  given_name?: string;
}

/**
 * جلب البروفايل عبر userinfo بدلاً من التحقق من توقيع id_token يدوياً —
 * access_token نفسه أثبت أصالته بلحظة تبادله بـclient_secret السري (تدفّق
 * عميل سري/confidential client لا عام)، فطلب userinfo المصادَق ببساطة
 * كافٍ بلا حاجة لمكتبة JWKS/JWT إضافية — تجنّب تعقيد غير مبرَّر لهذا التدفّق.
 */
export async function fetchGoogleProfile(accessToken: string): Promise<GoogleProfile> {
  const res = await fetch(USERINFO_ENDPOINT, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw badRequest('auth/google-profile-fetch-failed', 'Failed to fetch Google profile');
  }
  const data = (await res.json()) as GoogleUserinfoResponse;
  if (!data.email) {
    throw badRequest('auth/google-missing-email', 'Google account has no email');
  }
  return {
    email: data.email,
    emailVerified: data.email_verified === true,
    name: data.name ?? data.given_name ?? 'user',
  };
}
