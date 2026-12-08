import React, { useRef } from 'react';
import { CommunitySectionData } from '../types/discover.types.ts';
import { CommunityEntity } from '../../../core/types/community.types.ts';
import { CommunityCard } from './CommunityCard.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';

interface CommunitySectionProps {
  section: CommunitySectionData;
  onCommunityClick?: (community: CommunityEntity) => void;
}

export const CommunitySection: React.FC<CommunitySectionProps> = ({
  section,
  onCommunityClick,
}) => {
  const { t } = useLocale();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const title = t[section.titleKey] || section.titleKey;

  return (
    <div className="mb-7">
      {/* Section Title matching screenshot style */}
      <div className="px-4 mb-3">
        <h3 className="text-[17px] font-semibold text-white tracking-tight">
          {title}
        </h3>
      </div>

      {/* Horizontal Scrollable/Swipable Cards Container */}
      <div
        ref={scrollContainerRef}
        className="flex overflow-x-auto gap-3.5 px-4 pb-2 pt-0.5 no-scrollbar scroll-smooth cursor-grab active:cursor-grabbing"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {section.items.map((community) => (
          <CommunityCard
            key={community.id}
            community={community}
            onClick={onCommunityClick}
          />
        ))}
      </div>
    </div>
  );
};
