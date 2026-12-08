/**
 * ProfilePage Component
 * 
 * Connected to global LocaleContext (i18n) for dynamic multilingual support (Arabic, English, Russian).
 * Supports viewing own profile or other users' profiles via /profile/:userId.
 */
import React from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ROUTES } from '../../../core/routes/routes.ts';
import { useProfile } from '../hooks/useProfile.ts';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { ProfileTopBar } from './ProfileTopBar.tsx';
import { ProfileHeader } from './ProfileHeader.tsx';
import { ProfileBio } from './ProfileBio.tsx';
import { EditProfilePage } from './EditProfilePage.tsx';
import { ShareProfileSheet } from './ShareProfileSheet.tsx';
import { AccountMenuPage } from '../../settings/index.ts';
import { mediaService, MediaValidationError } from '../../../core/services/mediaService.ts';
import { Spinner } from '../../../core/components/Spinner.tsx';

interface ProfilePageProps {
  onBack?: () => void;
  onToggleBottomNav?: (show: boolean) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  onBack,
  onToggleBottomNav,
}) => {
  const { userId } = useParams<{ userId?: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { t, dir } = useLocale();

  const {
    profile,
    loading,
    isOwnProfile,
    refetch,
    isEditingProfile,
    setIsEditingProfile,
    isAccountMenuOpen,
    setIsAccountMenuOpen,
    isShareSheetOpen,
    setIsShareSheetOpen,
    uploadingAvatar,
    setUploadingAvatar,
    saveAvatar,
    setAvatarError,
  } = useProfile(userId);

  React.useEffect(() => {
    const isSubScreenActive = isEditingProfile || isAccountMenuOpen;
    onToggleBottomNav?.(!isSubScreenActive);
    return () => onToggleBottomNav?.(true);
  }, [isEditingProfile, isAccountMenuOpen, onToggleBottomNav]);

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      if (location.key !== 'default') {
        navigate(-1);
      } else {
        navigate(ROUTES.HOME, { replace: true });
      }
    }
  };

  const handleAvatarSelected = async (file: File) => {
    try {
      setUploadingAvatar(true);
      const photoURL = await mediaService.uploadImage(file);
      await saveAvatar(photoURL, t.avatarUpdated);
    } catch (err: unknown) {
      console.error('Failed to change avatar:', err);
      if (err instanceof MediaValidationError) {
        setAvatarError(t[err.translationKey]);
      } else {
        setAvatarError(t.avatarUploadError);
      }
    } finally {
      setUploadingAvatar(false);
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
    return (
      <div className="min-h-screen bg-page text-white flex flex-col items-center justify-center p-6 text-center">
        <p className="text-sm text-secondary mb-4">{t.profileNotFound}</p>
        <button
          type="button"
          onClick={handleBack}
          className="px-5 py-2 bg-accent text-page font-semibold rounded-xl text-xs cursor-pointer shadow-md"
        >
          {t.backToHome}
        </button>
      </div>
    );
  }

  // If in Account Settings Menu mode (المزيد)
  if (isAccountMenuOpen) {
    return (
      <AccountMenuPage
        coins={profile.coins}
        onBack={() => setIsAccountMenuOpen(false)}
      />
    );
  }

  // If in Edit Profile Mode, show EditProfilePage
  if (isEditingProfile) {
    return (
      <EditProfilePage
        profile={profile}
        onBack={() => setIsEditingProfile(false)}
        onProfileUpdated={() => {
          refetch();
          setIsEditingProfile(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-page text-white pb-24 flex flex-col" dir={dir}>
      {/* Top Bar with hamburger ☰ opening AccountMenuPage */}
      <ProfileTopBar
        coins={profile.coins}
        isOwnProfile={isOwnProfile}
        onBack={handleBack}
        onOpenMenu={() => setIsAccountMenuOpen(true)}
        onEditProfile={() => setIsEditingProfile(true)}
        onShareClick={() => setIsShareSheetOpen(true)}
      />

      {/* Share Profile Bottom Sheet */}
      <ShareProfileSheet
        shareUrl={`${window.location.origin}${ROUTES.PROFILE_USER(profile.id)}`}
        username={profile.username || profile.aminoId}
        isOpen={isShareSheetOpen}
        onClose={() => setIsShareSheetOpen(false)}
      />

      {/* Main Profile Content */}
      <main className="max-w-md mx-auto w-full flex flex-col flex-1">
        <ProfileHeader
          profile={profile}
          isOwnProfile={isOwnProfile}
          uploadingAvatar={uploadingAvatar}
          onAvatarSelected={handleAvatarSelected}
        />

        <ProfileBio
          bio={profile.bio}
          isOwnProfile={isOwnProfile}
          onEditClick={() => navigate(ROUTES.PROFILE_EDIT_BIO)}
        />
      </main>
    </div>
  );
};
