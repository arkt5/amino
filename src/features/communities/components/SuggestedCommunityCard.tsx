import React from 'react';
import { CommunityEntity } from '../../../core/types/community.types.ts';

interface SuggestedCommunityCardProps {
  community: CommunityEntity;
  onClick?: (community: CommunityEntity) => void;
}

export const SuggestedCommunityCard: React.FC<SuggestedCommunityCardProps> = ({ community, onClick }) => {
  return (
    <div
      onClick={() => onClick?.(community)}
      className="relative w-full aspect-[3/4] rounded-xl overflow-hidden shadow-lg border border-subtle hover:border-accent/60 bg-elevated select-none flex flex-col justify-between p-3 cursor-pointer group transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
    >
      {/* Background Image / Cover */}
      <img
        src={community.coverUrl}
        alt={community.name}
        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        loading="lazy"
      />

      {/* Dark overlay gradients for text contrast */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/40 pointer-events-none" />

      {/* Top Corner Icon / Badge */}
      <div className="relative z-10 w-full flex justify-end">
        {community.iconUrl && (
          <div className="w-10 h-10 rounded-lg overflow-hidden border border-subtle shadow-md bg-surface">
            <img
              src={community.iconUrl}
              alt={community.name}
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      {/* Bottom Title */}
      <div className="relative z-10 w-full text-center">
        <h3 className="text-sm font-semibold text-white group-hover:text-accent transition-colors drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] tracking-wide line-clamp-2">
          {community.name}
        </h3>
      </div>
    </div>
  );
};
