import { SupportedLocale, TranslationDict } from './types.ts';

export const discover: Record<SupportedLocale, Pick<TranslationDict, 'teamsPicks' | 'recommendedCommunities'>> = {
  ar: {
    teamsPicks: "اختيارات الفريق",
    recommendedCommunities: "المجتمعات الموصى بها",
  },
  en: {
    teamsPicks: "Team's Picks",
    recommendedCommunities: "Recommended Communities",
  },
  ru: {
    teamsPicks: "Выбор редакции",
    recommendedCommunities: "Рекомендуемые сообщества",
  },
};
