import React from 'react';
import { CommunityEntity } from '../../../core/types/community.types.ts';

interface MyCommunityCardProps {
  community: CommunityEntity;
  onClick?: (community: CommunityEntity) => void;
}

export const MyCommunityCard: React.FC<MyCommunityCardProps> = ({ community, onClick }) => {
  return (
    <div
      onClick={() => onClick?.(community)}
      className="w-32 sm:w-36 h-48 sm:h-52 rounded-xl overflow-hidden shadow-lg border border-subtle hover:border-accent/60 bg-elevated select-none flex flex-col justify-between p-3 relative shrink-0 cursor-pointer group transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
    >
      {/* Background Image / Cover */}
      <img
        src={community.coverUrl || community.iconUrl}
        alt={community.name}
        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        loading="lazy"
      />

      {/* Dark overlay gradients for text contrast */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/30 pointer-events-none" />

      {/* Top Corner Icon / Badge */}
      <div className="relative z-10 w-full flex justify-end">
        {community.iconUrl && (
          <div className="w-9 h-9 rounded-lg overflow-hidden border border-subtle shadow-md bg-surface">
            <img
              src={community.iconUrl}
              alt={community.name}
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      {/* Bottom Title & Member count */}
      <div className="relative z-10 w-full text-center">
        <h3 className="text-xs sm:text-sm font-semibold text-white group-hover:text-accent transition-colors drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] tracking-wide line-clamp-2 leading-tight">
          {community.name}
        </h3>
      </div>
    </div>
  );
};
