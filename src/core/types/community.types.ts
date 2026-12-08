import { SupportedLocale } from '../i18n/translations.ts';

/**
 * Unified Community Entity Model
 * Single source of truth for community data across all features.
 */
export interface CommunityEntity {
  id: string;
  name: string;
  nameLower?: string;
  nameKey?: string;
  subtitle?: string;
  typeId?: string;
  iconUrl: string;
  coverUrl?: string;
  description?: string;
  rules?: string;
  membersCount: number;
  tag?: string;
  createdBy: string;
  createdAt: number;
  updatedAt?: number;
  isRegistered?: boolean;
  locale?: SupportedLocale | 'all' | string;
  language?: SupportedLocale;
  bgColor?: string;
  badgeColor?: string;
  badgeBorder?: string;
}

