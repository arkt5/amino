import React from 'react';
import { AppHeader } from '../../../core/components/AppHeader.tsx';
import { useCommunityFilter } from '../../../core/context/CommunityFilterContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';

interface DiscoverHeaderProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onOpenLanguageModal: () => void;
  onOpenProfile?: () => void;
  onOpenSearch?: () => void;
}

export const DiscoverHeader: React.FC<DiscoverHeaderProps> = (props) => {
  const { communityType } = useCommunityFilter();
  const { t } = useLocale();

  const selectedTypeLabel =
    t.languages[communityType]?.nativeName ||
    (communityType === 'ar' ? 'العربية' : communityType === 'ru' ? 'Русский' : 'English');

  return <AppHeader {...props} selectedTypeLabel={selectedTypeLabel} />;
};

