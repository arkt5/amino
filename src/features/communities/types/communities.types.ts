export type CommunityPageTab = 'guidelines' | 'featured' | 'latestNews' | 'publicChats';

export interface CommunityTemplate {
  id: string;
  nameKey: string;
  descKey: string;
  detailsKey: string;
  pointsKeys: string[];
  emoji: string;
  bgColor: string; // Background color specified by design
  iconColor: string;
}

export interface CreateCommunityInput {
  name: string;
  typeId: string;
  iconUrl: string;
  coverUrl?: string;
  description: string;
  rules?: string;
}
