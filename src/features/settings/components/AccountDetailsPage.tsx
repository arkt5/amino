import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { ROUTES } from '../../../core/routes/routes.ts';
import { useAuthProvider } from '../hooks/useAuthProvider.ts';

interface AccountDetailsPageProps {
  onBack: () => void;
}

export const AccountDetailsPage: React.FC<AccountDetailsPageProps> = ({ onBack }) => {
  const { user } = useAuthContext();
  const { t, dir } = useLocale();
  const navigate = useNavigate();
  const provider = useAuthProvider();

  const userDisplayName = user?.displayName || user?.email?.split('@')[0] || 'User';
  const userEmail = user?.email || '—';

  return (
    <div className="min-h-screen bg-page text-white flex flex-col pb-16 select-none" dir={dir}>
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md px-4 py-3.5 border-b border-subtle flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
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
          {t.menuAccount}
        </h1>

        <div className="w-9 h-9" />
      </header>

      {/* Main Content Area */}
      <main className="max-w-md mx-auto w-full px-4 pt-4 flex-1 flex flex-col justify-between">
        {/* Account Info Cards Group */}
        <div className="bg-surface/90 rounded-xl overflow-hidden border border-subtle divide-y divide-subtle shadow-lg">
          {/* Row 1: اسم المستخدم (بدل Amino ID) */}
          <div className="w-full flex items-center justify-between px-4 py-3.5">
            <span className="text-sm font-normal text-secondary">
              {t.displayNameLabel}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white truncate max-w-[200px]">
                {userDisplayName}
              </span>
              <svg
                className={`w-4 h-4 text-secondary stroke-[2] ${dir === 'rtl' ? 'rotate-180' : ''}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </div>
          </div>

          {/* Row 2: ايميل */}
          <div className="w-full flex items-center justify-between px-4 py-3.5">
            <span className="text-sm font-normal text-secondary">
              {t.accountEmailLabel}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white/90 truncate max-w-[200px]" dir="ltr">
                {userEmail}
              </span>
              <svg
                className={`w-4 h-4 text-secondary stroke-[2] ${dir === 'rtl' ? 'rotate-180' : ''}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </div>
          </div>

          {/* Row 3: تغيير كلمة المرور — لا معنى له لمستخدم google بلا كلمة مرور */}
          {provider !== 'google' && (
            <div
              onClick={() => navigate(ROUTES.SETTINGS_CHANGE_PASSWORD)}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-white/5 transition cursor-pointer"
            >
              <span className="text-sm font-semibold text-white">
                {t.accountChangePasswordBtn}
              </span>
              <div className="text-secondary">
                <svg
                  className={`w-4 h-4 stroke-[2] ${dir === 'rtl' ? 'rotate-180' : ''}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons: تسجيل الخروج و حذف الحساب */}
        <div className="mt-8 space-y-3 pb-6">
          {/* تسجيل الخروج: يفتح نافذة تأكيد كلمة المرور للمطابقة */}
          <button
            type="button"
            onClick={() => navigate(ROUTES.SETTINGS_LOGOUT)}
            className="w-full h-12 rounded-xl bg-white hover:bg-gray-100 text-danger font-semibold text-sm transition cursor-pointer shadow-md flex items-center justify-center gap-2"
          >
            <span>{t.accountLogoutBtn}</span>
          </button>

          {/* حذف الحساب: زر أحمر بارز */}
          <button
            type="button"
            onClick={() => navigate(ROUTES.SETTINGS_DELETE_ACCOUNT)}
            className="w-full h-12 rounded-xl bg-danger hover:bg-danger/90 text-white font-semibold text-sm transition cursor-pointer shadow-md flex items-center justify-center gap-2"
          >
            <span>{t.accountDeleteBtn}</span>
          </button>
        </div>
      </main>
    </div>
  );
};
