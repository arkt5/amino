import { CommunitySectionData } from '../types/discover.types.ts';
import { CommunityEntity } from '../../../core/types/community.types.ts';
import { SupportedLocale } from '../../../core/i18n/translations.ts';
import { globalCommunitiesService } from '../../../core/services/globalCommunitiesService.ts';

export const discoverService = {
  /** Loads sections from backend communities filtered by community type. */
  async getSections(communityType: SupportedLocale, searchQuery: string = ''): Promise<CommunitySectionData[]> {
    const allCommunities = await globalCommunitiesService.getAllCommunities();

    const cleanQuery = searchQuery.trim().toLowerCase();

    const filtered: CommunityEntity[] = allCommunities.filter((item) => {
      const matchesSearch = !cleanQuery || item.name.toLowerCase().includes(cleanQuery);
      const itemLocale = item.language || item.locale || 'all';
      const matchesType = itemLocale === communityType;
      return matchesSearch && matchesType;
    });

    // If no communities found, return empty sections cleanly without fallbacks
    if (filtered.length === 0) {
      return [];
    }

    // Split real communities across sections:
    const half = Math.ceil(filtered.length / 2);
    const teamsPicks = filtered.slice(0, half);
    const recommended = filtered.slice(half);

    const sections: CommunitySectionData[] = [
      {
        id: 'teams-picks',
        titleKey: 'teamsPicks',
        items: teamsPicks,
      },
    ];

    if (recommended.length > 0) {
      sections.push({
        id: 'recommended',
        titleKey: 'recommendedCommunities',
        items: recommended,
      });
    }

    return sections;
  },
};
