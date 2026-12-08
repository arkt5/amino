import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { authService, isSessionExpiredErrorCode } from '../../../core/services/authService.ts';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ROUTES } from '../../../core/routes/routes.ts';

interface ChangePasswordPageProps {
  onBack: () => void;
}

export const ChangePasswordPage: React.FC<ChangePasswordPageProps> = ({ onBack }) => {
  const { t, dir } = useLocale();
  const { user } = useAuthContext();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(t.passwordMismatchError);
      return;
    }

    if (newPassword.length < 8) {
      setError(t.changePasswordTooShort);
      return;
    }

    try {
      setLoading(true);
      await authService.changePassword(currentPassword, newPassword);
      showToast(t.passwordChangedSuccess);
      onBack();
    } catch (err: unknown) {
      console.error('Password change error:', err);
      const fbErr = err as { code?: string; message?: string };
      if (fbErr?.code === 'auth/wrong-password' || fbErr?.code === 'auth/invalid-credential') {
        setError(t.passwordInvalidError);
      } else if (fbErr?.code === 'auth/weak-password') {
        setError(t.passwordMismatchError);
      } else if (isSessionExpiredErrorCode(fbErr?.code)) {
        setError(t.sessionExpiredError);
      } else {
        setError(t.errorOccurred);
      }
    } finally {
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
          {t.accountChangePasswordBtn}
        </h1>

        <div className="w-9 h-9" />
      </header>

      <main className="max-w-md mx-auto w-full px-4 pt-4 flex-1 flex flex-col">
        <div className="w-full bg-surface border border-subtle rounded-xl p-5 text-white shadow-2xl space-y-4">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/40 rounded-xl text-xs text-red-400 font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">
                {t.currentPasswordLabel}
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-elevated border border-subtle text-sm text-white placeholder-secondary focus:outline-none focus:border-accent transition"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => navigate(ROUTES.RESET_PASSWORD, { state: { presetEmail: user?.email || undefined } })}
                className="mt-2 text-xs text-accent font-semibold hover:underline cursor-pointer block mx-auto"
              >
                {t.forgotPasswordLink}
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">
                {t.newPasswordLabel}
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                maxLength={200}
                className="w-full h-11 px-3.5 rounded-xl bg-elevated border border-subtle text-sm text-white placeholder-secondary focus:outline-none focus:border-accent transition"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">
                {t.confirmNewPasswordLabel}
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                maxLength={200}
                className="w-full h-11 px-3.5 rounded-xl bg-elevated border border-subtle text-sm text-white placeholder-secondary focus:outline-none focus:border-accent transition"
                placeholder="••••••••"
              />
            </div>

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
                className="px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-page text-xs font-semibold transition cursor-pointer shadow-md disabled:opacity-50 flex items-center gap-1.5"
              >
                {loading ? (
                  <>
                    <Spinner size="xs" className="border-page" />
                    <span>{t.savingChanges}</span>
                  </>
                ) : (
                  <span>{t.save}</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};
