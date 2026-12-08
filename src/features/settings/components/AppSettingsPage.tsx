import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { ROUTES } from '../../../core/routes/routes.ts';
import { useUserSettings } from '../hooks/useUserSettings.ts';
import { BlockedUsersPage } from './BlockedUsersPage.tsx';
import { LanguageSelectionView } from './LanguageSelectionView.tsx';

interface AppSettingsPageProps {
  onBack: () => void;
}

export const AppSettingsPage: React.FC<AppSettingsPageProps> = ({ onBack }) => {
  const { t, dir, locale } = useLocale();
  const navigate = useNavigate();
  const {
    settings,
    loading,
    updatingNotifications,
    toggleNotifications,
    setChatPermission,
    unblockUser,
  } = useUserSettings();

  const [activeSubView, setActiveSubView] = useState<'blocked' | 'language' | null>(null);
  const [isChatMenuOpen, setIsChatMenuOpen] = useState(false);

  // Sub-view: Blocked Users
  if (activeSubView === 'blocked') {
    return (
      <BlockedUsersPage
        blockedUsers={settings.blockedUsers}
        onUnblock={unblockUser}
        onBack={() => setActiveSubView(null)}
      />
    );
  }

  // Sub-view: Language Selection
  if (activeSubView === 'language') {
    return (
      <LanguageSelectionView
        onBack={() => setActiveSubView(null)}
      />
    );
  }

  const getLocaleDisplayName = () => {
    switch (locale) {
      case 'ar':
        return 'العربية';
      case 'en':
        return 'English';
      case 'ru':
        return 'Русский';
      default:
        return 'العربية';
    }
  };

  return (
    <div className="min-h-screen bg-page text-white flex flex-col pb-16 select-none" dir={dir}>
      {/* Top Header matching photo_2026-08-22_21-51-50 */}
      <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md px-4 py-3.5 border-b border-subtle flex items-center justify-between">
        {/* Back Button */}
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

        {/* Title: إعدادات */}
        <h1 className="text-base font-semibold text-white tracking-wide">
          {t.menuSettings}
        </h1>

        {/* Three dots icon (matching screenshot top left / top right) */}
        <div className="w-9 h-9 flex items-center justify-center text-white/70">
          <svg className="w-5 h-5 fill-currentColor" viewBox="0 0 24 24">
            <circle cx="5" cy="12" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="19" cy="12" r="2" />
          </svg>
        </div>
      </header>

      {/* Main Settings Body matching photo_2026-08-22_21-51-50 */}
      <main className="max-w-md mx-auto w-full px-4 pt-4 flex-1 flex flex-col justify-between">
        <div className="space-y-4">
          {/* Section Header: عالمي */}
          <div className="px-1">
            <span className="text-xs font-semibold text-secondary">
              {t.settingsSectionGlobal}
            </span>
          </div>

          {/* Group: عالمي Settings */}
          <div className="bg-surface/90 rounded-xl overflow-hidden border border-subtle divide-y divide-subtle shadow-lg">
            {/* 1. منتدياتك */}
            <div
              onClick={() => navigate(ROUTES.SETTINGS_COMMUNITIES)}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-white/5 transition cursor-pointer"
            >
              <span className="text-sm font-semibold text-white">
                {t.menuYourCommunities}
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

            {/* 2. الإشعارات (Toggle Switch) */}
            <div className="w-full flex items-center justify-between px-4 py-3.5">
              <span className="text-sm font-semibold text-white">
                {t.settingsNotifications}
              </span>

              <button
                type="button"
                onClick={toggleNotifications}
                disabled={loading || updatingNotifications}
                className={`w-12 h-6.5 rounded-full p-0.5 transition-colors duration-300 ease-in-out cursor-pointer flex items-center ${
                  settings.notificationsEnabled ? 'bg-accent' : 'bg-subtle'
                }`}
                aria-label="Toggle notifications"
              >
                <div
                  className={`w-5.5 h-5.5 rounded-full bg-white shadow-md transform transition-transform duration-300 ease-in-out ${
                    settings.notificationsEnabled
                      ? dir === 'rtl'
                        ? '-translate-x-5.5'
                        : 'translate-x-5.5'
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* 2. مستخدمين محظورين */}
            <div
              onClick={() => setActiveSubView('blocked')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-white/5 transition cursor-pointer"
            >
              <span className="text-sm font-semibold text-white">
                {t.settingsBlockedUsers}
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

            {/* 3. اسمح بطلبات الدردشة الواردة */}
            <div className="w-full relative">
              <div
                onClick={() => setIsChatMenuOpen(!isChatMenuOpen)}
                className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-white/5 transition cursor-pointer"
              >
                <div>
                  <span className="text-sm font-semibold text-white block">
                    {t.settingsAllowChatRequests}
                  </span>
                  <span className="text-xs text-secondary block mt-0.5 font-normal">
                    {settings.chatRequestPolicy === 'all'
                      ? t.settingsChatOptionEveryone
                      : settings.chatRequestPolicy === 'following'
                      ? t.settingsChatOptionFollowing
                      : t.settingsChatOptionNone}
                  </span>
                </div>

                <div className="text-secondary">
                  <svg
                    className={`w-4 h-4 stroke-[2] transform transition-transform ${
                      isChatMenuOpen ? 'rotate-90' : dir === 'rtl' ? 'rotate-180' : ''
                    }`}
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

              {/* Chat Permission Dropdown Options */}
              {isChatMenuOpen && (
                <div className="bg-surface px-4 py-2 border-t border-subtle space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setChatPermission('all');
                      setIsChatMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between py-2 px-3 rounded-xl text-xs font-semibold cursor-pointer transition ${
                      settings.chatRequestPolicy === 'all'
                        ? 'bg-accent/10 text-accent'
                        : 'text-secondary hover:bg-white/5'
                    }`}
                  >
                    <span>{t.settingsChatOptionEveryone}</span>
                    {settings.chatRequestPolicy === 'all' && <span>✓</span>}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setChatPermission('following');
                      setIsChatMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between py-2 px-3 rounded-xl text-xs font-semibold cursor-pointer transition ${
                      settings.chatRequestPolicy === 'following'
                        ? 'bg-accent/10 text-accent'
                        : 'text-secondary hover:bg-white/5'
                    }`}
                  >
                    <span>{t.settingsChatOptionFollowing}</span>
                    {settings.chatRequestPolicy === 'following' && <span>✓</span>}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setChatPermission('off');
                      setIsChatMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between py-2 px-3 rounded-xl text-xs font-semibold cursor-pointer transition ${
                      settings.chatRequestPolicy === 'off'
                        ? 'bg-accent/10 text-accent'
                        : 'text-secondary hover:bg-white/5'
                    }`}
                  >
                    <span>{t.settingsChatOptionNone}</span>
                    {settings.chatRequestPolicy === 'off' && <span>✓</span>}
                  </button>
                </div>
              )}
            </div>

            {/* 4. لغة المحتوى */}
            <div
              onClick={() => setActiveSubView('language')}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-white/5 transition cursor-pointer"
            >
              <div>
                <span className="text-sm font-semibold text-white block">
                  {t.settingsContentLanguage}
                </span>
                <span className="text-xs text-secondary block mt-0.5 font-normal">
                  {getLocaleDisplayName()}
                </span>
              </div>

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
          </div>
        </div>

        {/* Bottom Area: تسجيل الخروج (بالأسفل مع التحقق من كلمة المرور) + Copyright matching photo_2026-08-22_21-51-50 */}
        <div className="mt-10 space-y-5 pb-6">
          <button
            type="button"
            onClick={() => navigate(ROUTES.SETTINGS_LOGOUT)}
            className="w-full h-12 rounded-xl bg-white hover:bg-gray-100 text-danger font-semibold text-sm transition cursor-pointer shadow-md flex items-center justify-center gap-2"
          >
            <span>{t.accountLogoutBtn}</span>
          </button>

          <div className="text-center space-y-1">
            <p className="text-[11px] text-secondary font-mono">
              {t.appVersionText} 3.5.34745
            </p>
            <p className="text-[10px] text-secondary">
              {t.appCopyrightText} ©2026 Narvii Inc.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
