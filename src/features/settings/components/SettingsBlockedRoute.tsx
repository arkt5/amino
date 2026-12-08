import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ROUTES } from '../../../core/routes/routes.ts';
import { useUserSettings } from '../hooks/useUserSettings.ts';
import { BlockedUsersPage } from './BlockedUsersPage.tsx';

/** Route-level container for /settings/blocked — owns the settings fetch, BlockedUsersPage stays a pure display component. */
export const SettingsBlockedRoute: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { settings, unblockUser } = useUserSettings();

  const handleBack = () => {
    if (location.key !== 'default') {
      navigate(-1);
    } else {
      navigate(ROUTES.SETTINGS_APP, { replace: true });
    }
  };

  return (
    <BlockedUsersPage
      blockedUsers={settings.blockedUsers}
      onBack={handleBack}
      onUnblock={async (id) => {
        await unblockUser(id);
      }}
    />
  );
};
