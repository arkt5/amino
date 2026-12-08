import { CommunityEntity } from '../../../core/types/community.types.ts';

export interface CommunitySectionData {
  id: string;
  titleKey: 'teamsPicks' | 'recommendedCommunities';
  items: CommunityEntity[];
}
