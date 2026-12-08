import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLocale } from '../context/LocaleContext.tsx';
import { ROUTES } from '../routes/routes.ts';

export type MainTabType = 'discover' | 'amino' | 'chat' | 'store';

interface BottomNavProps {
  activeTab?: MainTabType;
  onTabChange?: (tab: MainTabType) => void;
}

export const BottomNav: React.FC<BottomNavProps> = () => {
  const { t } = useLocale();
  const navigate = useNavigate();
  const location = useLocation();

  // Determine active tab based on current pathname
  const currentPath = location.pathname;
  const isDiscover = currentPath === ROUTES.HOME || currentPath === ROUTES.DISCOVER;
  const isAmino = currentPath.startsWith(ROUTES.AMINO);
  const isChat = currentPath.startsWith(ROUTES.CHAT);
  const isStore = currentPath.startsWith(ROUTES.STORE);

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-subtle px-2 py-1.5"
      style={{
        boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.45)',
      }}
    >
      <div className="max-w-md mx-auto flex items-center justify-around">
        {/* 1. Discover Tab */}
        <button
          type="button"
          onClick={() => navigate(ROUTES.DISCOVER)}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all duration-150 cursor-pointer ${
            isDiscover ? 'text-white' : 'text-secondary hover:text-white'
          }`}
        >
          <div className="w-6 h-6 flex items-center justify-center">
            {isDiscover ? (
              <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center shadow-xs">
                <svg
                  className="w-3.5 h-3.5 text-surface"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <polygon points="12 3 17 12 12 21 7 12 12 3" />
                  <polygon points="12 3 17 12 12 13 7 12 12 3" className="fill-surface" />
                  <polygon points="12 13 17 12 12 21 7 12 12 13" className="fill-subtle" />
                </svg>
              </div>
            ) : (
              <div className="w-5 h-5 rounded-full bg-secondary/40 flex items-center justify-center">
                <svg
                  className="w-3.5 h-3.5 text-surface"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <polygon points="12 3 17 12 12 21 7 12 12 3" />
                </svg>
              </div>
            )}
          </div>
          <span className="text-[11px] font-semibold mt-1 tracking-tight">
            {t.navDiscover}
          </span>
        </button>

        {/* 2. Communities Tab */}
        <button
          type="button"
          onClick={() => navigate(ROUTES.AMINO)}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all duration-150 cursor-pointer ${
            isAmino ? 'text-white' : 'text-secondary hover:text-white'
          }`}
        >
          <div className="w-6 h-6 flex items-center justify-center">
            <svg
              className={`w-5 h-5 ${isAmino ? 'text-white' : 'text-secondary'}`}
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
              <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
              <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
              <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
            </svg>
          </div>
          <span className="text-[11px] font-semibold mt-1 tracking-tight">
            {t.navAmino}
          </span>
        </button>

        {/* 3. Chats Tab */}
        <button
          type="button"
          onClick={() => navigate(ROUTES.CHAT)}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all duration-150 cursor-pointer ${
            isChat ? 'text-white' : 'text-secondary hover:text-white'
          }`}
        >
          <div className="w-6 h-6 flex items-center justify-center">
            <svg
              className={`w-5 h-5 ${isChat ? 'text-white' : 'text-secondary'}`}
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 3C6.477 3 2 7.029 2 12c0 2.219.895 4.252 2.396 5.808-.266 1.636-1.042 2.87-1.077 2.925a.75.75 0 0 0 .708 1.157c2.327-.14 4.316-.99 5.565-1.782C10.373 20.697 11.168 21 12 21c5.523 0 10-4.029 10-9s-4.477-9-10-9z" />
            </svg>
          </div>
          <span className="text-[11px] font-semibold mt-1 tracking-tight">
            {t.navChat}
          </span>
        </button>

        {/* 4. Store Tab */}
        <button
          type="button"
          onClick={() => navigate(ROUTES.STORE)}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all duration-150 cursor-pointer ${
            isStore ? 'text-white' : 'text-secondary hover:text-white'
          }`}
        >
          <div className="w-6 h-6 flex items-center justify-center">
            <svg
              className={`w-5 h-5 ${isStore ? 'text-white' : 'text-secondary'}`}
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M2.25 6.75c0-.828.672-1.5 1.5-1.5h16.5c.828 0 1.5.672 1.5 1.5 0 1.242-.976 2.25-2.25 2.25a2.247 2.247 0 0 1-1.875-1.012 2.247 2.247 0 0 1-3.75 0 2.247 2.247 0 0 1-3.75 0 2.247 2.247 0 0 1-3.75 0A2.247 2.247 0 0 1 4.5 9c-1.274 0-2.25-1.008-2.25-2.25z" />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M4 10.5v8.25c0 .69.56 1.25 1.25 1.25h13.5c.69 0 1.25-.56 1.25-1.25V10.5h-2v5.5a.75.75 0 0 1-.75.75h-3a.75.75 0 0 1-.75-.75V10.5H4zm8.5 5.5v-4.5h2v4.5h-2z"
              />
            </svg>
          </div>
          <span className="text-[11px] font-semibold mt-1 tracking-tight">
            {t.navStore}
          </span>
        </button>
      </div>
    </nav>
  );
};
