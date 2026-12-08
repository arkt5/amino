import { apiFetch, ApiClientError, API_BASE_URL } from '../config/api.ts';
import { AppUser, AuthProviderKind, LoginCredentials, RegisterCredentials } from '../types/auth.types.ts';

/**
 * بديل onAuthStateChanged الحي لفيربيز — لا اشتراك خادم حقيقي هنا (جلسات
 * كوكي لا SDK عميل مباشر)، فبَثّ التغيّر عبر EventTarget داخلي: كل دالة
 * مُغيِّرة للحالة (دخول/تسجيل/خروج) تُصدر الحدث بعد نجاحها، وsubscribeToAuthState
 * تستمع له بالإضافة لفحص GET /auth/me مرة واحدة عند أول اشتراك — يحافظ على
 * نفس سلوك AuthContext.tsx الحالي (بلا أي تعديل عليه) داخل نفس التبويب؛
 * لا مزامنة حيّة عبر تبويبات أخرى (فارق مقبول موثَّق، خارج ما توفّره جلسة كوكي).
 */
const authEvents = new EventTarget();
let cachedUser: AppUser | null = null;

function setCachedUser(user: AppUser | null): void {
  cachedUser = user;
  authEvents.dispatchEvent(new CustomEvent('change', { detail: user }));
}

function mapError(err: unknown): never {
  if (err instanceof ApiClientError) {
    throw Object.assign(new Error(err.message), { code: err.code });
  }
  throw err;
}

const SESSION_EXPIRED_CODES = new Set(['auth/invalid-access-token', 'auth/missing-access-token', 'auth/session-reuse-detected']);

export function isSessionExpiredErrorCode(code?: string): boolean {
  return !!code && SESSION_EXPIRED_CODES.has(code);
}

export const authService = {
  async loginWithEmail(credentials: LoginCredentials): Promise<void> {
    try {
      const { user } = await apiFetch<{ user: AppUser }>('/auth/login', {
        method: 'POST',
        body: credentials,
        skipRefresh: true,
      });
      setCachedUser(user);
    } catch (err) {
      mapError(err);
    }
  },

  async registerWithEmail(credentials: RegisterCredentials): Promise<void> {
    try {
      const { user } = await apiFetch<{ user: AppUser }>('/auth/register', {
        method: 'POST',
        body: credentials,
        skipRefresh: true,
      });
      setCachedUser(user);
    } catch (err) {
      mapError(err);
    }
  },

  /**
   * تدفّق Authorization Code من الخادم — تحويل صفحة كاملة، لا نافذة منبثقة.
   * الوعد لا يُحسَم فعلياً (المتصفح يغادر الصفحة)؛ العودة بعد نجاح المصادقة
   * تُحمِّل التطبيق من جديد بالكامل، فـAuthContext يكتشف الجلسة الجديدة
   * تلقائياً بفحصه الأول بلا أي كود إضافي.
   */
  async loginWithGoogle(): Promise<void> {
    window.location.assign(`${API_BASE_URL}/auth/google/start`);
    return new Promise(() => {});
  },

  /**
   * فحص لمرة واحدة لحالة الجلسة الحالية + استماع للتغيّرات داخل نفس
   * التبويب (انظر تعليق authEvents أعلى الملف). يطابق شكل الاستدعاء الذي
   * يتوقعه AuthContext.tsx الحالي حرفياً — بلا أي تعديل هناك.
   */
  subscribeToAuthState(onChange: (user: AppUser | null) => void, onError: (message: string) => void): () => void {
    const listener = (event: Event) => {
      onChange((event as CustomEvent<AppUser | null>).detail);
    };
    authEvents.addEventListener('change', listener);

    apiFetch<{ user: AppUser }>('/auth/me')
      .then(({ user }) => {
        cachedUser = user;
        onChange(user);
      })
      .catch((err) => {
        if (err instanceof ApiClientError && err.status === 401) {
          cachedUser = null;
          onChange(null);
          return;
        }
        onError(err instanceof Error ? err.message : String(err));
      });

    return () => authEvents.removeEventListener('change', listener);
  },

  /** يطابق getAuthProvider — من الحالة المخبَّأة محلياً (نفس طبيعة auth.currentUser المتزامنة بفيربيز). */
  getAuthProvider(): AuthProviderKind | null {
    return cachedUser?.authProvider ?? null;
  },

  /**
   * يطابق reauthenticateCurrentUser — يستهلكه LogoutPage.tsx فعلياً (تسجيل
   * خروج بتأكيد هوية). حسابات كلمة المرور: تحقق حقيقي عبر POST
   * /auth/verify-password. حسابات Google: صلاحية الجلسة الحالية وحدها كافية
   * (تبسيط موثَّق — إعادة بناء تدفّق OAuth reauth الكامل خارج النطاق، انظر
   * تعليق deleteAccount بالباكند لنفس المبدأ).
   */
  async reauthenticateCurrentUser(password?: string): Promise<void> {
    if (this.getAuthProvider() !== 'google') {
      try {
        await apiFetch('/auth/verify-password', { method: 'POST', body: { password: password || '' } });
      } catch (err) {
        mapError(err);
      }
    }
  },

  async sendPasswordReset(email: string): Promise<void> {
    try {
      await apiFetch('/auth/password-reset/request', { method: 'POST', body: { email }, skipRefresh: true });
    } catch (err) {
      mapError(err);
    }
  },

  async confirmPasswordReset(token: string, newPassword: string): Promise<void> {
    try {
      await apiFetch('/auth/password-reset/confirm', {
        method: 'POST',
        body: { token, newPassword },
        skipRefresh: true,
      });
    } catch (err) {
      mapError(err);
    }
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      await apiFetch('/auth/change-password', { method: 'POST', body: { currentPassword, newPassword } });
    } catch (err) {
      mapError(err);
    }
  },

  async deleteAccount(currentPassword?: string): Promise<void> {
    try {
      await apiFetch('/auth/account', { method: 'DELETE', body: { currentPassword } });
      setCachedUser(null);
    } catch (err) {
      mapError(err);
    }
  },

  async logout(): Promise<void> {
    try {
      await apiFetch('/auth/logout', { method: 'POST', skipRefresh: true });
    } finally {
      setCachedUser(null);
    }
  },
};
