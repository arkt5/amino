import React from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { ROUTES } from '../../../core/routes/routes.ts';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { EmptyState } from '../../../core/components/EmptyState.tsx';
import { useFollowList } from '../hooks/useFollowList.ts';

interface FollowListPageProps {
  type: 'followers' | 'following';
}

export const FollowListPage: React.FC<FollowListPageProps> = ({ type }) => {
  const { userId: routeUserId } = useParams<{ userId?: string }>();
  const { user: authUser } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();
  const { t, dir } = useLocale();

  const targetUserId = routeUserId || authUser?.uid || '';
  const { users, loading, error, refetch } = useFollowList(targetUserId, type);

  const isFollowers = type === 'followers';
  const pageTitle = isFollowers ? t.followersTitle : t.followingTitle;

  const handleBack = () => {
    if (location.key !== 'default') {
      navigate(-1);
    } else if (targetUserId) {
      navigate(ROUTES.PROFILE_USER(targetUserId), { replace: true });
    } else {
      navigate(ROUTES.PROFILE, { replace: true });
    }
  };

  const handleUserClick = (uid: string) => {
    navigate(ROUTES.PROFILE_USER(uid));
  };

  return (
    <div className="min-h-screen bg-page text-white flex flex-col select-none" dir={dir}>
      {/* Top Header matching exact screenshot header */}
      <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md px-4 py-3.5 border-b border-subtle flex items-center justify-between">
        {/* Back Button */}
        <button
          type="button"
          onClick={handleBack}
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

        {/* Title: المتابعون / المتابعة */}
        <h1 className="text-base font-semibold text-white tracking-wide">
          {pageTitle}
        </h1>

        {/* Placeholder for symmetrical spacing */}
        <div className="w-9 h-9" />
      </header>

      {/* Main Content Area */}
      <main className="max-w-md mx-auto w-full px-4 pt-4 pb-20 flex-1">
        {loading ? (
          <div className="py-20 flex items-center justify-center">
            <Spinner size="lg" />
          </div>
        ) : error ? (
          <div className="py-12">
            <ErrorState
              message={error}
              onRetry={refetch}
            />
          </div>
        ) : users.length === 0 ? (
          <div className="py-16">
            <EmptyState
              title={isFollowers ? t.noFollowersYet : t.noFollowingYet}
              description={isFollowers ? t.noFollowersDesc : t.noFollowingDesc}
            />
          </div>
        ) : (
          <div className="space-y-2.5">
            {users.map((item) => (
              <div
                key={item.uid}
                onClick={() => handleUserClick(item.uid)}
                className="w-full flex items-center justify-between p-3.5 bg-surface/90 hover:bg-surface rounded-xl border border-subtle transition cursor-pointer select-none group shadow-md"
              >
                {/* User Info (Avatar + Names) */}
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  {/* Avatar Circle with Cyan Outline matching screenshot */}
                  <div className="w-12 h-12 rounded-full p-0.5 border-2 border-accent overflow-hidden flex-shrink-0 flex items-center justify-center bg-surface">
                    {item.avatarUrl ? (
                      <img
                        src={item.avatarUrl}
                        alt={item.displayName || item.username || 'User'}
                        className="w-full h-full object-cover rounded-full"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full rounded-full bg-elevated flex items-center justify-center text-accent font-semibold text-base">
                        {(item.displayName || item.username || 'U').charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* Name and Handle */}
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-sm font-semibold text-white truncate group-hover:text-accent transition-colors">
                      {item.displayName || item.username || 'User'}
                    </span>
                    <span className="text-xs text-secondary font-normal truncate mt-0.5" dir="ltr">
                      @{item.username || item.uid.slice(0, 8)}
                    </span>
                  </div>
                </div>

                {/* Level Badge matching screenshot (LV {level}) */}
                <div className="flex-shrink-0 ml-3 mr-1">
                  <span className="px-2.5 py-1 rounded-lg bg-surface border border-subtle text-accent text-xs font-extrabold tracking-wide flex items-center gap-1 shadow-sm">
                    <span>LV</span>
                    <span>{item.level || 1}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
