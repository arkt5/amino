import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';

interface ProfileBioProps {
  bio: string;
  isOwnProfile?: boolean;
  onEditClick: () => void;
}

export const ProfileBio: React.FC<ProfileBioProps> = ({
  bio,
  isOwnProfile = true,
  onEditClick,
}) => {
  const { t } = useLocale();

  return (
    <div className="w-full flex flex-col items-center px-4 my-3">
      {/* Clickable Bio or Placeholder matching screenshot with i18n */}
      <div
        onClick={() => {
          if (!isOwnProfile) return;
          onEditClick();
        }}
        className={`w-full text-center py-2 px-4 rounded-xl transition ${
          isOwnProfile ? 'cursor-pointer hover:bg-white/5 group' : ''
        }`}
      >
        {bio ? (
          <p className="text-sm text-white whitespace-pre-wrap leading-relaxed">
            {bio}
          </p>
        ) : (
          <p className="text-xs text-secondary font-normal group-hover:text-accent transition-colors">
            {isOwnProfile ? t.tapToAddBio : ''}
          </p>
        )}
      </div>
    </div>
  );
};
