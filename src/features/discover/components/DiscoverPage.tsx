import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDiscover } from '../hooks/useDiscover.ts';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ErrorState } from '../../../core/components/ErrorState.tsx';
import { EmptyState } from '../../../core/components/EmptyState.tsx';
import { CommunityTypeModal } from '../../../core/components/CommunityTypeModal.tsx';
import { DiscoverHeader } from './DiscoverHeader.tsx';
import { CommunitySection } from './CommunitySection.tsx';
import { CommunityEntity } from '../../../core/types/community.types.ts';
import { SearchPage } from '../../search/index.ts';
import { ROUTES } from '../../../core/routes/routes.ts';

interface DiscoverPageProps {
  onSelectCommunity?: (community: CommunityEntity) => void;
  onOpenProfile?: () => void;
  onOpenSearch?: () => void;
  onToggleBottomNav?: (show: boolean) => void;
}

export const DiscoverPage: React.FC<DiscoverPageProps> = ({
  onSelectCommunity,
  onOpenProfile,
  onOpenSearch,
  onToggleBottomNav,
}) => {
  const navigate = useNavigate();
  const { t } = useLocale();
  const {
    sections,
    searchQuery,
    setSearchQuery,
    loading,
    error,
    refetch,
    isCommunityTypeModalOpen,
    openCommunityTypeModal,
    closeCommunityTypeModal,
  } = useDiscover();

  const [isInternalSearchOpen, setIsInternalSearchOpen] = useState(false);

  const handleTriggerSearch = () => {
    if (onOpenSearch) {
      onOpenSearch();
    } else {
      setIsInternalSearchOpen(true);
    }
  };

  React.useEffect(() => {
    onToggleBottomNav?.(!isInternalSearchOpen);
    return () => onToggleBottomNav?.(true);
  }, [isInternalSearchOpen, onToggleBottomNav]);

  const handleCommunityClick = (comm: CommunityEntity) => {
    if (onSelectCommunity) {
      onSelectCommunity(comm);
    } else {
      navigate(ROUTES.COMMUNITY(comm.id));
    }
  };

  // If internal fallback search view is triggered
  if (isInternalSearchOpen) {
    return (
      <SearchPage
        onCancel={() => setIsInternalSearchOpen(false)}
        onSelectItem={(item) => {
          if (item.type === 'community') {
            setIsInternalSearchOpen(false);
            navigate(ROUTES.COMMUNITY(item.id));
          } else if (item.type === 'user') {
            setIsInternalSearchOpen(false);
            navigate(ROUTES.PROFILE_USER(item.id));
          }
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-page text-white pb-24 select-none relative">
      {/* Top Header with Search, Community Type filter button, and Profile Avatar */}
      <DiscoverHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenLanguageModal={openCommunityTypeModal}
        onOpenProfile={onOpenProfile}
        onOpenSearch={handleTriggerSearch}
      />

      {/* Main Discover Content */}
      <main className="pt-2 max-w-2xl mx-auto px-1">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <Spinner size="lg" />
          </div>
        ) : error ? (
          <div className="py-12 px-4">
            <ErrorState
              message={t.errorOccurred}
              onRetry={refetch}
            />
          </div>
        ) : sections.length === 0 ? (
          <div className="py-12 px-4">
            <EmptyState
              title={t.noSearchResultsYet}
              description={t.noSearchResultsDesc}
            />
          </div>
        ) : (
          <div>
            {sections.map((section) => (
              <CommunitySection
                key={section.id}
                section={section}
                onCommunityClick={handleCommunityClick}
              />
            ))}
          </div>
        )}
      </main>

      {/* Community Type Selection Modal */}
      <CommunityTypeModal
        isOpen={isCommunityTypeModalOpen}
        onClose={closeCommunityTypeModal}
      />
    </div>
  );
};

