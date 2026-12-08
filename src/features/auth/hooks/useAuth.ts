import { useState } from 'react';
import { authService } from '../../../core/services/authService.ts';
import { LoginCredentials, RegisterCredentials } from '../../../core/types/auth.types.ts';
import { TranslationDict } from '../../../core/i18n/translations.ts';

/** Translation key of the message to show — never raw exception text (rendered as `t[error]`). */
export type AuthErrorKey = Extract<keyof TranslationDict, `authErr${string}`>;

export const useAuth = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<AuthErrorKey | null>(null);

  const login = async (credentials: LoginCredentials) => {
    setLoading(true);
    setError(null);
    try {
      await authService.loginWithEmail(credentials);
    } catch (err: unknown) {
      setError(mapAuthError((err as { code?: string }).code));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (credentials: RegisterCredentials) => {
    setLoading(true);
    setError(null);
    try {
      await authService.registerWithEmail(credentials);
    } catch (err: unknown) {
      setError(mapAuthError((err as { code?: string }).code));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    setError(null);
    try {
      await authService.loginWithGoogle();
    } catch (err: unknown) {
      setError(mapAuthError((err as { code?: string }).code));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    setError(null);
    try {
      await authService.logout();
    } catch (err: unknown) {
      console.error('Logout failed:', err);
      setError('authErrGeneric');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    login,
    register,
    loginWithGoogle,
    logout,
    clearError: () => setError(null),
  };
};

/**
 * أكواد الباكند الجديد لا تميّز "بريد غير صالح" عن "كلمة مرور ضعيفة" (كلاهما
 * auth/invalid-input من فحص zod موحَّد)، ولا "مستخدم غائب" عن "كلمة مرور
 * خاطئة" (auth/invalid-credentials موحَّد أمنياً — منع enumeration). لا مسار
 * Google بالواجهة أصلاً بعد التحويل لصفحة كاملة (authService.loginWithGoogle
 * لا يرمي أي خطأ متزامن، الصفحة تنتقل قبل أي catch ممكن).
 */
function mapAuthError(code: string | undefined): AuthErrorKey {
  switch (code) {
    case 'auth/invalid-credentials':
    case 'auth/wrong-password':
      return 'authErrWrongCredentials';
    case 'auth/email-already-in-use':
      return 'authErrEmailInUse';
    default:
      return 'authErrGeneric';
  }
}
