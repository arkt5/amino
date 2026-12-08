import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { CommunityEntity } from '../../../core/types/community.types.ts';
import { CommunityRole, CommunityPermissions } from '../../../core/services/permissionsService.ts';

interface YourCommunityRowProps {
  community: CommunityEntity;
  role: CommunityRole;
  permissions: CommunityPermissions;
  onSelect: (communityId: string) => void;
  onLeaveClick: (community: CommunityEntity) => void;
}

export const YourCommunityRow: React.FC<YourCommunityRowProps> = ({
  community,
  role,
  permissions,
  onSelect,
  onLeaveClick,
}) => {
  const { t, dir } = useLocale();

  // Role badge text mapping
  const getRoleBadgeLabel = (r: CommunityRole) => {
    switch (r) {
      case 'owner':
        return t.roleLeaderBadge;
      case 'curator':
        return t.roleCuratorBadge;
      case 'member':
      default:
        return t.roleMemberBadge;
    }
  };

  const handleRowClick = () => {
    onSelect(community.id);
  };

  const handleLeaveButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onLeaveClick(community);
  };

  return (
    <div
      onClick={handleRowClick}
      className="w-full flex items-center justify-between p-3.5 bg-surface/90 hover:bg-elevated rounded-xl border border-subtle transition cursor-pointer select-none group shadow-md"
      dir={dir}
    >
      {/* Right side in RTL: Avatar + Community Name & Info */}
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        {/* Community Icon / Thumbnail */}
        <div className="w-13 h-13 rounded-xl bg-elevated border border-subtle overflow-hidden flex-shrink-0 flex items-center justify-center">
          {community.iconUrl ? (
            <img
              src={community.iconUrl}
              alt={community.name}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-elevated flex items-center justify-center text-secondary font-semibold text-lg">
              {community.name ? community.name.charAt(0).toUpperCase() : 'A'}
            </div>
          )}
        </div>

        {/* Text Details: Name and Meta info (members count · role) */}
        <div className="flex flex-col min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-white truncate group-hover:text-accent transition-colors">
            {community.name}
          </h3>
          <div className="flex items-center gap-1.5 text-xs text-secondary mt-1 font-normal truncate">
            <span>
              {community.membersCount} {t.members}
            </span>
            <span className="text-secondary">·</span>
            <span>{getRoleBadgeLabel(role)}</span>
          </div>
        </div>
      </div>

      {/* Left side in RTL: Action Button OR Leader Badge (matching exact screenshot design) */}
      <div className="flex items-center flex-shrink-0 ml-3 mr-1" onClick={(e) => e.stopPropagation()}>
        {permissions.canLeaveCommunity ? (
          // Leave Button: Red outlined button matching screenshot styling
          <button
            type="button"
            onClick={handleLeaveButtonClick}
            className="px-4 py-1.5 rounded-xl border border-red-500/50 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 text-xs font-semibold transition cursor-pointer active:scale-95"
          >
            {t.leaveCommunityAction}
          </button>
        ) : (
          // Owner/Leader Badge: subtle dark badge when user cannot leave (is owner)
          <span className="px-3 py-1 rounded-xl bg-surface border border-subtle text-xs font-semibold text-secondary">
            {t.roleLeaderBadge}
          </span>
        )}
      </div>
    </div>
  );
};
