import React from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { ROUTES } from '../../../core/routes/routes.ts';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { useProfile } from '../hooks/useProfile.ts';
import { EditProfilePage } from './EditProfilePage.tsx';

/** Route-level container for /profile/edit — owns the profile fetch, EditProfilePage stays a pure display component. */
export const ProfileEditRoute: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, loading, refetch } = useProfile();

  const handleBack = () => {
    if (location.key !== 'default') {
      navigate(-1);
    } else {
      navigate(ROUTES.PROFILE, { replace: true });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!profile) {
    return <Navigate to={ROUTES.PROFILE} replace />;
  }

  return (
    <EditProfilePage
      profile={profile}
      onBack={handleBack}
      onProfileUpdated={() => {
        refetch();
        navigate(ROUTES.PROFILE, { replace: true });
      }}
    />
  );
};
