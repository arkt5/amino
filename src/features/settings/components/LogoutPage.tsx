import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { authService, isSessionExpiredErrorCode } from '../../../core/services/authService.ts';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ROUTES } from '../../../core/routes/routes.ts';
import { useAuthProvider } from '../hooks/useAuthProvider.ts';

interface LogoutPageProps {
  onBack: () => void;
}

export const LogoutPage: React.FC<LogoutPageProps> = ({ onBack }) => {
  const { t, dir } = useLocale();
  const { user } = useAuthContext();
  const provider = useAuthProvider();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleError = (err: unknown, context: string) => {
    console.error(context, err);
    const fbErr = err as { code?: string; message?: string };
    if (fbErr?.code === 'auth/wrong-password' || fbErr?.code === 'auth/invalid-credential') {
      setError(t.passwordInvalidError);
    } else if (isSessionExpiredErrorCode(fbErr?.code)) {
      setError(t.sessionExpiredError);
    } else {
      setError(t.errorOccurred);
    }
  };

  const handleLogout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!password) {
      return;
    }

    try {
      setLoading(true);
      await authService.reauthenticateCurrentUser(password);
      await authService.logout();
      onBack();
    } catch (err: unknown) {
      handleError(err, 'Logout with password error:');
      setLoading(false);
    }
  };

  const handleGoogleLogout = async () => {
    setError(null);
    try {
      setLoading(true);
      await authService.reauthenticateCurrentUser();
      await authService.logout();
      onBack();
    } catch (err: unknown) {
      handleError(err, 'Logout with Google reauth error:');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-page text-white flex flex-col pb-16 select-none" dir={dir}>
      <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md px-4 py-3.5 border-b border-subtle flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={loading}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 text-white/90 hover:text-white transition cursor-pointer"
          aria-label={t.goBack}
        >
          <svg
            className={`w-6 h-6 stroke-[2.2] ${dir === 'rtl' ? '' : 'rotate-180'}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        <h1 className="text-base font-semibold text-white tracking-wide">
          {t.accountLogoutBtn}
        </h1>

        <div className="w-9 h-9" />
      </header>

      <main className="max-w-md mx-auto w-full px-4 pt-4 flex-1 flex flex-col">
        <div className="w-full bg-surface border border-subtle rounded-2xl p-5 text-white shadow-2xl space-y-4">
          <p className="text-xs text-secondary leading-relaxed">
            {provider === 'google' ? t.googleReauthDescription : t.logoutPasswordPrompt}
          </p>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/40 rounded-xl text-xs text-red-400 font-medium">
              {error}
            </div>
          )}

          {provider === 'google' && (
            <button
              type="button"
              onClick={handleGoogleLogout}
              disabled={loading}
              className="w-full h-11 bg-white hover:bg-gray-100 active:bg-gray-200 text-gray-900 font-semibold text-sm rounded-lg flex items-center justify-center gap-2 transition shadow-sm disabled:opacity-50"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>{t.continueWithGoogleBtn}</span>
            </button>
          )}

          <form onSubmit={provider === 'google' ? (e) => { e.preventDefault(); handleGoogleLogout(); } : handleLogout} className="space-y-3.5">
            {provider !== 'google' && (
              <div>
                <label className="block text-xs font-semibold text-secondary mb-1">
                  {t.currentPasswordLabel}
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-elevated border border-subtle text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent transition"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.RESET_PASSWORD, { state: { presetEmail: user?.email || undefined } })}
                  className="mt-2 text-xs text-accent font-semibold hover:underline cursor-pointer"
                >
                  {t.forgotPasswordLink}
                </button>
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onBack}
                disabled={loading}
                className="px-4 py-2.5 rounded-xl bg-elevated hover:bg-subtle text-xs font-semibold text-secondary hover:text-white transition cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 rounded-xl bg-danger hover:bg-red-700 text-white text-xs font-bold transition cursor-pointer shadow-md disabled:opacity-50 flex items-center gap-1.5"
              >
                {loading ? (
                  <>
                    <Spinner size="xs" className="border-white" />
                    <span>{t.savingChanges}</span>
                  </>
                ) : (
                  <span>{t.accountLogoutBtn}</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};
