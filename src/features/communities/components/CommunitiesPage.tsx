import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { AppHeader } from '../../../core/components/AppHeader.tsx';
import { LanguageSelectModal } from '../../../core/components/LanguageSelectModal.tsx';
import { JoinCommunityCard } from './JoinCommunityCard.tsx';
import { MyCommunityCard } from './MyCommunityCard.tsx';
import { CreateCommunityBanner } from './CreateCommunityBanner.tsx';
import { SuggestedCommunityCard } from './SuggestedCommunityCard.tsx';
import { CommunityTypeSelectPage } from './CommunityTypeSelectPage.tsx';
import { CreateCommunityFormPage } from './CreateCommunityFormPage.tsx';
import { CommunityEntity } from '../../../core/types/community.types.ts';
import { ROUTES } from '../../../core/routes/routes.ts';
import { useCommunitiesHub } from '../hooks/useCommunitiesHub.ts';

interface CommunitiesPageProps {
  onOpenProfile?: () => void;
  onOpenSearch?: () => void;
}

export const CommunitiesPage: React.FC<CommunitiesPageProps> = ({
  onOpenProfile,
  onOpenSearch,
}) => {
  const navigate = useNavigate();
  const { t, dir } = useLocale();

  const {
    viewState,
    selectedTemplate,
    userCommunities,
    suggestedCommunities,
    startCreate,
    selectTemplate,
    cancelCreation,
    backToTypeSelect,
    handleCreationSuccess,
  } = useCommunitiesHub();

  const [isLangModalOpen, setIsLangModalOpen] = useState(false);

  const handleOpenCommunity = (community: CommunityEntity) => {
    navigate(ROUTES.COMMUNITY(community.id));
  };

  // Render Sub-Views
  if (viewState === 'select_type') {
    return (
      <CommunityTypeSelectPage
        onBack={cancelCreation}
        onSelectType={selectTemplate}
      />
    );
  }

  if (viewState === 'create_form' && selectedTemplate) {
    return (
      <CreateCommunityFormPage
        template={selectedTemplate}
        onBack={backToTypeSelect}
        onSuccess={handleCreationSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-page text-white flex flex-col pb-24 select-none relative" dir={dir}>
      {/* Shared Header (Search, Language, Bell, Profile) */}
      <AppHeader
        onOpenLanguageModal={() => setIsLangModalOpen(true)}
        onOpenProfile={onOpenProfile}
        onOpenSearch={onOpenSearch}
      />

      {/* Language Selection Modal */}
      <LanguageSelectModal
        isOpen={isLangModalOpen}
        onClose={() => setIsLangModalOpen(false)}
      />

      {/* Main Content Area */}
      <main className="max-w-md mx-auto w-full px-4 pt-3 flex flex-col flex-1">
        {/* Section 1: منتدياتي (My Communities) */}
        <section className="w-full mb-3">
          <h2 className="text-base font-extrabold text-white mb-3 tracking-wide">
            {t.myCommunities}
          </h2>

          {/* Horizontal Scroll Row - Join Community Card + User's Joined/Created Communities */}
          <div className="w-full flex items-center gap-3 overflow-x-auto no-scrollbar py-1">
            <JoinCommunityCard
              onClick={() => {
                // If user clicks Join Community card, open first suggested or search
                if (suggestedCommunities.length > 0) {
                  navigate(ROUTES.COMMUNITY(suggestedCommunities[0].id));
                } else if (onOpenSearch) {
                  onOpenSearch();
                }
              }}
            />

            {/* Display User's Communities (Created + Joined) */}
            {userCommunities.map((comm) => (
              <MyCommunityCard
                key={comm.id}
                community={comm}
                onClick={handleOpenCommunity}
              />
            ))}
          </div>
        </section>

        {/* Section 2: Create Your Own Banner */}
        <CreateCommunityBanner onClick={startCreate} />

        {/* Section 3: مقترحة (Suggested Divider with two side lines) */}
        <div className="w-full flex items-center gap-3 my-4">
          <div className="flex-1 h-[1px] bg-subtle" />
          <span className="text-xs font-semibold text-secondary tracking-wider px-1">
            {t.suggested}
          </span>
          <div className="flex-1 h-[1px] bg-subtle" />
        </div>

        {/* Section 4: 2-Column Grid for Suggested Communities */}
        <div className="w-full grid grid-cols-2 gap-3.5 pb-6">
          {suggestedCommunities.map((item) => (
            <SuggestedCommunityCard
              key={item.id}
              community={item}
              onClick={handleOpenCommunity}
            />
          ))}
        </div>
      </main>
    </div>
  );
};

