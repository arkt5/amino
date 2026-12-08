import React from 'react';
import { CommunityEntity } from '../../../core/types/community.types.ts';

interface CommunityCardProps {
  community: CommunityEntity;
  onClick?: (community: CommunityEntity) => void;
}

export const CommunityCard: React.FC<CommunityCardProps> = ({ community, onClick }) => {
  return (
    <div
      onClick={() => onClick?.(community)}
      className="shrink-0 w-[130px] flex flex-col cursor-pointer group select-none"
    >
      {/* Rectangular Card Matching Photo */}
      <div
        className="w-full h-[180px] rounded-xl relative p-2.5 transition-transform duration-200 group-hover:scale-[1.02] shadow-lg overflow-hidden border border-subtle"
        style={{ background: community.bgColor || 'linear-gradient(180deg, #183359 0%, #0d1e38 100%)' }}
      >
        {/* Background Image / Cover if available */}
        {(community.coverUrl || community.iconUrl) && (
          <img
            src={community.coverUrl || community.iconUrl}
            alt={community.name}
            className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        )}

        {/* Subtle glossy/dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

        {/* Small rounded badge icon at upper corner matching screenshot */}
        <div
          className="absolute top-2.5 right-2.5 w-6 h-6 rounded-md border flex items-center justify-center shadow-md backdrop-blur-xs overflow-hidden"
          style={{
            backgroundColor: community.badgeColor || 'rgba(255, 255, 255, 0.2)',
            borderColor: community.badgeBorder || 'rgba(255, 255, 255, 0.4)',
          }}
        >
          {community.iconUrl && (
            <img src={community.iconUrl} alt="" className="w-full h-full object-cover" />
          )}
        </div>
      </div>

      {/* Community Title below card */}
      <div className="mt-2 px-1 text-center">
        <h4 className="text-[13px] font-semibold text-white tracking-tight line-clamp-2 leading-tight group-hover:text-accent transition-colors">
          {community.name}
        </h4>
      </div>
    </div>
  );
};
