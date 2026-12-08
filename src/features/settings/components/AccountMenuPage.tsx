import React, { useState } from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { SettingsMenuKey } from '../types/settings.types.ts';
import { SettingsPlaceholderPage } from './SettingsPlaceholderPage.tsx';
import { AccountDetailsPage } from './AccountDetailsPage.tsx';
import { AppSettingsPage } from './AppSettingsPage.tsx';

interface AccountMenuPageProps {
  coins?: number;
  onBack: () => void;
}

export const AccountMenuPage: React.FC<AccountMenuPageProps> = ({
  coins = 0,
  onBack,
}) => {
  const { t, dir } = useLocale();
  const [selectedKey, setSelectedKey] = useState<SettingsMenuKey | null>(null);

  const getTitleForKey = (key: SettingsMenuKey) => {
    switch (key) {
      case 'account':
        return t.menuAccount;
      case 'wallet':
        return t.menuWallet;
      case 'store':
        return t.menuStore;
      case 'settings':
        return t.menuSettings;
      default:
        return '';
    }
  };

  // If "حساب" is selected, render full real AccountDetailsPage
  if (selectedKey === 'account') {
    return <AccountDetailsPage onBack={() => setSelectedKey(null)} />;
  }

  // If "إعدادات" is selected, render full real AppSettingsPage
  if (selectedKey === 'settings') {
    return <AppSettingsPage onBack={() => setSelectedKey(null)} />;
  }

  // If other menu items are selected, show clean placeholder
  if (selectedKey !== null) {
    return (
      <SettingsPlaceholderPage
        title={getTitleForKey(selectedKey)}
        itemKey={selectedKey}
        onBack={() => setSelectedKey(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-page text-white flex flex-col pb-16 select-none" dir={dir}>
      {/* Top Header matching "المزيد" navigation header */}
      <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md px-4 py-3.5 border-b border-subtle flex items-center justify-between">
        {/* Back Button (matching screenshot header right arrow for RTL) */}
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

        {/* Title: المزيد */}
        <h1 className="text-base font-semibold text-white tracking-wide">
          {t.menuMore}
        </h1>

        {/* Placeholder for center balance */}
        <div className="w-9 h-9" />
      </header>

      {/* Main List Body with structured groups matching the screenshot */}
      <main className="max-w-md mx-auto w-full px-4 pt-4 space-y-4">
        {/* Group 1: حساب */}
        <div className="bg-surface/90 rounded-xl overflow-hidden border border-subtle divide-y divide-subtle shadow-lg">
          <div
            onClick={() => setSelectedKey('account')}
            className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-white/5 transition cursor-pointer"
          >
            {/* Title */}
            <span className="text-sm font-semibold text-white">
              {t.menuAccount}
            </span>

            {/* Left side (in RTL) indicator: Warning icon + Chevron */}
            <div className="flex items-center gap-2 text-secondary">
              <div className="w-5 h-5 flex items-center justify-center text-amber-400">
                <svg
                  className="w-4 h-4 fill-amber-400/20 stroke-amber-400 stroke-[2]"
                  viewBox="0 0 24 24"
                >
                  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </div>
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

        {/* Group 2: محفظتي + متجر */}
        <div className="bg-surface/90 rounded-xl overflow-hidden border border-subtle divide-y divide-subtle shadow-lg">
          {/* محفظتي */}
          <div
            onClick={() => setSelectedKey('wallet')}
            className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-white/5 transition cursor-pointer"
          >
            <span className="text-sm font-semibold text-white">
              {t.menuWallet}
            </span>

            {/* Coin balance + Chevron */}
            <div className="flex items-center gap-2 text-secondary">
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-elevated border border-subtle">
                <span className="text-xs font-semibold text-white">{coins}</span>
                <div className="w-3.5 h-3.5 rounded-full bg-gold text-gold-contrast text-[9px] font-extrabold flex items-center justify-center border border-subtle shadow-xs">
                  A
                </div>
              </div>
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

          {/* متجر */}
          <div
            onClick={() => setSelectedKey('store')}
            className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-white/5 transition cursor-pointer"
          >
            <span className="text-sm font-semibold text-white">
              {t.menuStore}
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
        </div>

        {/* Group 3: إعدادات */}
        <div className="bg-surface/90 rounded-xl overflow-hidden border border-subtle divide-y divide-subtle shadow-lg">
          <div
            onClick={() => setSelectedKey('settings')}
            className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-white/5 transition cursor-pointer"
          >
            <span className="text-sm font-semibold text-white">
              {t.menuSettings}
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
        </div>
      </main>
    </div>
  );
};
