import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { ROUTES } from '../../../core/routes/routes.ts';
import { CommunityRole, CommunityPermissions } from '../../../core/services/permissionsService.ts';
import { YourCommunityRow } from './YourCommunityRow.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { EmptyState } from '../../../core/components/EmptyState.tsx';
import { ConfirmModal } from '../../../core/components/ConfirmModal.tsx';
import { useUserCommunities } from '../hooks/useUserCommunities.ts';

interface YourCommunitiesPageProps {
  onBack?: () => void;
}

export const YourCommunitiesPage: React.FC<YourCommunitiesPageProps> = ({ onBack }) => {
  const { t, dir } = useLocale();
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    communities,
    rolesMap,
    permissionsMap,
    loading,
    error,
    communityToLeave,
    setCommunityToLeave,
    isLeaving,
    leaveCommunity,
    refetch,
  } = useUserCommunities();

  // Safe navigation back
  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (location.key !== 'default') {
      navigate(-1);
    } else {
      navigate(ROUTES.SETTINGS_APP, { replace: true });
    }
  };

  const handleSelectCommunity = (communityId: string) => {
    navigate(ROUTES.COMMUNITY(communityId));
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

        {/* Title: منتدياتك */}
        <h1 className="text-base font-semibold text-white tracking-wide">
          {t.menuYourCommunities}
        </h1>

        {/* Balance / Placeholder for symmetrical layout */}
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
        ) : communities.length === 0 ? (
          <div className="py-16">
            <EmptyState
              title={t.noJoinedCommunitiesYet}
              description={t.noJoinedCommunitiesDesc}
              action={{
                label: t.joinCommunity,
                onClick: () => navigate(ROUTES.AMINO),
              }}
            />
          </div>
        ) : (
          <div className="space-y-3">
            {communities.map((comm) => {
              const role: CommunityRole = rolesMap[comm.id] || (comm.createdBy === user?.uid ? 'owner' : 'member');
              const permissions: CommunityPermissions = permissionsMap[comm.id] || {
                canManageMembers: role === 'owner' || role === 'curator',
                canDeleteCommunity: role === 'owner',
                canManageRoles: role === 'owner',
                canEditCommunity: role === 'owner',
                canPost: true,
              };

              return (
                <YourCommunityRow
                  key={comm.id}
                  community={comm}
                  role={role}
                  permissions={permissions}
                  onSelect={handleSelectCommunity}
                  onLeaveClick={(targetComm) => setCommunityToLeave(targetComm)}
                />
              );
            })}
          </div>
        )}
      </main>

      {/* Confirmation Modal for Leaving a Community */}
      <ConfirmModal
        isOpen={communityToLeave !== null}
        title={t.communityLeaveConfirmTitle}
        description={
          communityToLeave
            ? `${communityToLeave.name}: ${t.communityLeaveConfirmDesc}`
            : t.communityLeaveConfirmDesc
        }
        confirmLabel={t.leaveCommunityAction}
        cancelLabel={t.cancel}
        isDestructive={true}
        isLoading={isLeaving}
        onConfirm={() => leaveCommunity()}
        onClose={() => setCommunityToLeave(null)}
      />
    </div>
  );
};

