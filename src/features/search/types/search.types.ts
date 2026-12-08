export type SearchTab = 'communities' | 'users' | 'chats' | 'others';

export interface SearchResultItem {
  id: string;
  type: 'community' | 'user' | 'chat' | 'other';
  title: string;
  subtitle: string; // e.g. "Amino ID: Anime" or "@wanowo3"
  extraInfo?: string; // e.g. "178 أعضاء | العربية" or "متابعين: 40"
  description?: string; // e.g. short bio or snippet
  photoURL?: string;
  bgColor?: string;
  badgeColor?: string;
  badgeBorder?: string;
}
