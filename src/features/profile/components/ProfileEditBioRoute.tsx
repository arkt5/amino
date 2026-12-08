import React from 'react';
import { Navigate } from 'react-router-dom';
import { ROUTES } from '../../../core/routes/routes.ts';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { useSafeGoBack } from '../../../core/hooks/useSafeGoBack.ts';
import { useProfile } from '../hooks/useProfile.ts';
import { EditBioPage } from './EditBioPage.tsx';

/** Route-level container for /profile/edit-bio — owns the profile fetch, EditBioPage stays a pure display component. */
export const ProfileEditBioRoute: React.FC = () => {
  const goBackToProfile = useSafeGoBack(ROUTES.PROFILE);
  const { profile, loading, updateBio } = useProfile();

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
    <EditBioPage
      bio={profile.bio}
      onBack={goBackToProfile}
      onSave={updateBio}
    />
  );
};
