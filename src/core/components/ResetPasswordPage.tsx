import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ROUTES } from '../routes/routes.ts';
import { useLocale } from '../context/LocaleContext.tsx';
import { authService } from '../services/authService.ts';
import { Spinner } from './Spinner.tsx';

interface ResetPasswordPageProps {
  /** Given ⇒ email field is locked to this value (settings context). Omitted ⇒ empty, editable field (login context). */
  presetEmail?: string;
  onBack: () => void;
}

export const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({ presetEmail, onBack }) => {
  const { t, dir } = useLocale();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [token] = useState(() => searchParams.get('token')?.trim() ?? '');
  const [stage, setStage] = useState<'request' | 'sent' | 'complete'>('request');
  const [email, setEmail] = useState(presetEmail || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!token || !location.search) return;
    const nextSearchParams = new URLSearchParams(location.search);
    nextSearchParams.delete('token');
    const search = nextSearchParams.toString();
    navigate(
      { pathname: ROUTES.RESET_PASSWORD, search: search ? `?${search}` : '' },
      { replace: true },
    );
  }, [location.search, navigate, token]);

  useEffect(() => {
    if (stage !== 'complete') return;
    const timeout = window.setTimeout(() => navigate(ROUTES.LOGIN, { replace: true }), 2500);
    return () => window.clearTimeout(timeout);
  }, [navigate, stage]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || loading) return;

    setError(null);
    try {
      setLoading(true);
      await authService.sendPasswordReset(email.trim());
      if (isMountedRef.current) setStage('sent');
    } catch (err: unknown) {
      console.error('Send password reset error:', err);
      if (isMountedRef.current) setError(t.resetLinkGenericError);
    } finally {
      if (isMountedRef.current) setLoading(false);
    }
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || loading) return;

    setError(null);
    if (newPassword.length < 8 || newPassword.length > 200) {
      setError(t.resetPasswordPasswordLengthError);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t.passwordMismatchError);
      return;
    }

    try {
      setLoading(true);
      await authService.confirmPasswordReset(token, newPassword);
      if (isMountedRef.current) setStage('complete');
    } catch (err: unknown) {
      console.error('Confirm password reset error:', err);
      const code = err instanceof Error && 'code' in err ? err.code : undefined;
      if (isMountedRef.current) {
        setError(code === 'auth/invalid-reset-token'
          ? t.resetPasswordInvalidToken
          : t.resetPasswordConfirmGenericError);
      }
    } finally {
      if (isMountedRef.current) setLoading(false);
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
          {t.resetPasswordTitle}
        </h1>

        <div className="w-9 h-9" />
      </header>

      <main className="max-w-md mx-auto w-full px-4 pt-4 flex-1 flex flex-col">
        <div className="w-full bg-surface border border-subtle rounded-2xl p-5 text-white shadow-2xl space-y-4">
          {token ? (
            stage === 'complete' ? (
              <div className="space-y-4 text-center">
                <div className="w-16 h-16 mx-auto rounded-full border-2 border-success bg-success/10 flex items-center justify-center">
                  <svg
                    className="w-7 h-7 text-success stroke-[2.5]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <h4 className="text-base font-bold text-white">{t.resetPasswordCompleteTitle}</h4>
                <p className="text-xs text-secondary leading-relaxed">{t.resetPasswordCompleteDescription}</p>
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.LOGIN, { replace: true })}
                  className="w-full py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-page text-sm font-semibold transition cursor-pointer shadow-md"
                >
                  {t.authLoginTitle}
                </button>
              </div>
            ) : (
              <>
                {error && (
                  <div className="p-3 bg-danger/10 border border-danger/40 rounded-xl text-xs text-danger font-medium">
                    {error}
                  </div>
                )}
                <form onSubmit={handleConfirm} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-secondary mb-1">
                      {t.newPasswordLabel}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      maxLength={200}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-elevated border border-subtle text-sm text-white placeholder-secondary focus:outline-none focus:border-accent transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-secondary mb-1">
                      {t.confirmNewPasswordLabel}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      maxLength={200}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-elevated border border-subtle text-sm text-white placeholder-secondary focus:outline-none focus:border-accent transition"
                    />
                  </div>
                  <div className="pt-2 flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={onBack}
                      disabled={loading}
                      className="px-4 py-2.5 rounded-xl bg-elevated hover:bg-subtle text-xs font-semibold text-secondary hover:text-white transition cursor-pointer"
                    >
                      {t.resetPasswordBackBtn}
                    </button>
                    <button
                      type="submit"
                      disabled={loading || !newPassword || !confirmPassword}
                      className="px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-page text-xs font-semibold transition cursor-pointer shadow-md disabled:opacity-50 flex items-center gap-1.5"
                    >
                      {loading ? (
                        <>
                          <Spinner size="xs" className="border-page" />
                          <span>{t.savingChanges}</span>
                        </>
                      ) : (
                        <span>{t.resetPasswordConfirmBtn}</span>
                      )}
                    </button>
                  </div>
                </form>
              </>
            )
          ) : stage === 'request' ? (
            <>
              <p className="text-xs text-secondary leading-relaxed">
                {t.resetPasswordDescription}
              </p>

              {error && (
                <div className="p-3 bg-danger/10 border border-danger/40 rounded-xl text-xs text-danger font-medium">
                  {error}
                </div>
              )}

              <form onSubmit={handleSend} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-secondary mb-1">
                    {t.resetPasswordEmailLabel}
                  </label>
                  <input
                    type="email"
                    required
                    readOnly={!!presetEmail}
                    disabled={!!presetEmail}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full h-11 px-3.5 rounded-xl bg-elevated border border-subtle text-sm text-white placeholder-secondary focus:outline-none focus:border-accent transition ${
                      presetEmail ? 'opacity-70 cursor-not-allowed' : ''
                    }`}
                    placeholder="user@example.com"
                    dir="ltr"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={onBack}
                    disabled={loading}
                    className="px-4 py-2.5 rounded-xl bg-elevated hover:bg-subtle text-xs font-semibold text-secondary hover:text-white transition cursor-pointer"
                  >
                    {t.resetPasswordBackBtn}
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !email}
                    className="px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-page text-xs font-semibold transition cursor-pointer shadow-md disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {loading ? (
                      <>
                        <Spinner size="xs" className="border-page" />
                        <span>{t.savingChanges}</span>
                      </>
                    ) : (
                      <span>{t.sendResetLinkBtn}</span>
                    )}
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="space-y-4 text-center">
              <div className="w-16 h-16 mx-auto rounded-full border-2 border-success bg-success/10 flex items-center justify-center">
                <svg
                  className="w-7 h-7 text-success stroke-[2.5]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>

              <h4 className="text-base font-bold text-white">{t.resetLinkSentTitle}</h4>

              <p className="text-xs text-secondary leading-relaxed">
                {t.resetLinkSentDescription}
                <br />
                <span className="text-accent font-semibold" dir="ltr">{email}</span>
              </p>

              <div className="p-3 bg-warning/10 border border-warning/40 rounded-xl text-xs text-warning font-medium leading-relaxed">
                {t.resetLinkValidityWarning}
              </div>

              <button
                type="button"
                onClick={onBack}
                className="w-full py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-page text-sm font-semibold transition cursor-pointer shadow-md"
              >
                {t.okButton}
              </button>

              <p className="text-[11px] text-secondary">{t.didntReceiveEmailHint}</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
