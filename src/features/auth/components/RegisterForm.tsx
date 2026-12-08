import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth.ts';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';

interface RegisterFormProps {
  onSuccess?: () => void;
  onSwitchToLogin: () => void;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({ onSuccess, onSwitchToLogin }) => {
  const { t } = useLocale();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { register, loginWithGoogle, loading, error, clearError } = useAuth();

  const isFormValid = username.trim().length > 0 && email.trim().length > 0 && password.length >= 8;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid || loading) return;
    try {
      await register({ username, email, password });
      onSuccess?.();
    } catch {
      // Error handled in hook
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
      onSuccess?.();
    } catch {
      // Error handled in hook
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Title */}
      <h2 className="text-[22px] font-semibold text-white text-center mb-6">
        {t.authRegisterTitle}
      </h2>

      {/* Error display */}
      {error && (
        <div className="w-full mb-4 p-3 bg-red-900/40 border border-red-500/50 text-red-200 text-xs rounded-lg flex items-center justify-between">
          <span>{t[error]}</span>
          <button onClick={clearError} className="text-red-400 hover:text-red-200 text-sm font-semibold mr-2">✕</button>
        </div>
      )}

      {/* Google Login Button */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading}
        className="w-full h-11 bg-white hover:bg-gray-100 active:bg-gray-200 text-gray-900 font-semibold text-[15px] rounded-lg flex items-center justify-center space-x-2 space-x-reverse transition shadow-sm mb-5"
      >
        <svg className="w-5 h-5 ml-2" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
        </svg>
        <span>{t.continueWithGoogleBtn}</span>
      </button>

      {/* Divider */}
      <div className="text-secondary text-[15px] font-normal my-4">
        {t.authOrDivider}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="w-full space-y-6 mt-2">
        {/* Username */}
        <div className="w-full">
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            maxLength={50}
            placeholder={t.authUsernamePlaceholder}
            className="w-full bg-transparent text-white text-base placeholder-secondary border-b border-subtle focus:border-accent pb-2 outline-none transition text-right"
          />
        </div>

        {/* Email */}
        <div className="w-full">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.authEmailPlaceholder}
            className="w-full bg-transparent text-white text-base placeholder-secondary border-b border-subtle focus:border-accent pb-2 outline-none transition text-right"
          />
        </div>

        {/* Password */}
        <div className="w-full">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            maxLength={200}
            placeholder={t.authPasswordMinPlaceholder}
            className="w-full bg-transparent text-white text-base placeholder-secondary border-b border-subtle focus:border-accent pb-2 outline-none transition text-right"
          />
        </div>

        {/* Links */}
        <div className="flex flex-col items-center justify-center space-y-3 pt-3">
          <div className="text-sm text-white flex items-center gap-1">
            <span>{t.authHaveAccountPrompt}</span>
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="text-accent font-semibold hover:underline cursor-pointer"
            >
              {t.authLoginTitle}
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-6">
          <button
            type="submit"
            disabled={!isFormValid || loading}
            className={`w-full h-12 rounded-md font-semibold text-base transition duration-200 flex items-center justify-center ${
              isFormValid && !loading
                ? 'bg-accent hover:bg-accent-hover active:bg-accent-active text-page cursor-pointer shadow-lg shadow-accent/20'
                : 'bg-disabled text-secondary cursor-not-allowed border border-subtle'
            }`}
          >
            {loading ? (
              <Spinner size="base" className="border-white/60" />
            ) : (
              <span>{t.authRegisterTitle}</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
