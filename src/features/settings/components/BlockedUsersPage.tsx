import React, { useState } from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { BlockedUserItem } from '../types/settings.types.ts';
import { EmptyState } from '../../../core/components/EmptyState.tsx';
import { ConfirmModal } from '../../../core/components/ConfirmModal.tsx';

interface BlockedUsersPageProps {
  blockedUsers: BlockedUserItem[];
  onBack: () => void;
  onUnblock: (user: BlockedUserItem) => void | Promise<void>;
}

export const BlockedUsersPage: React.FC<BlockedUsersPageProps> = ({
  blockedUsers,
  onBack,
  onUnblock,
}) => {
  const { t, dir } = useLocale();
  const [selectedUser, setSelectedUser] = useState<BlockedUserItem | null>(null);
  const [isUnblocking, setIsUnblocking] = useState(false);

  const handleConfirmUnblock = async () => {
    if (!selectedUser) return;
    try {
      setIsUnblocking(true);
      await onUnblock(selectedUser);
      setSelectedUser(null);
    } catch (err) {
      console.error('Failed to unblock user:', err);
    } finally {
      setIsUnblocking(false);
    }
  };

  return (
    <div className="min-h-screen bg-page text-white flex flex-col select-none" dir={dir}>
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
          {t.blockedUsersTitle}
        </h1>

        <div className="w-9 h-9" />
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto w-full px-4 pt-4 flex-1 flex flex-col">
        {blockedUsers.length === 0 ? (
          <EmptyState
            title={t.noBlockedUsers}
            icon={
              <svg
                className="w-8 h-8 stroke-[1.8]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
              </svg>
            }
          />
        ) : (
          <div className="bg-surface/90 rounded-xl overflow-hidden border border-subtle divide-y divide-subtle shadow-lg">
            {blockedUsers.map((user) => (
              <div
                key={user.uid}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-elevated border border-subtle shrink-0 flex items-center justify-center">
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.displayName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-sm font-bold text-accent">
                        {(user.displayName || '?').charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm font-semibold text-white block truncate">
                      {user.displayName}
                    </span>
                    {user.handle && (
                      <span className="text-xs text-secondary block truncate font-mono">
                        @{user.handle}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedUser(user)}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition cursor-pointer shrink-0"
                >
                  {t.unblockBtn}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={selectedUser !== null}
        title={t.unblockConfirmTitle}
        description={t.unblockConfirmDesc}
        confirmLabel={t.unblockBtn}
        cancelLabel={t.cancel}
        isDestructive={false}
        isLoading={isUnblocking}
        onConfirm={handleConfirmUnblock}
        onClose={() => setSelectedUser(null)}
      />
    </div>
  );
};
