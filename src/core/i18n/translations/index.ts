import { SupportedLocale, TranslationDict } from './types.ts';
import { common } from './common.ts';
import { auth } from './auth.ts';
import { profile } from './profile.ts';
import { communities } from './communities.ts';
import { chat } from './chat.ts';
import { settings } from './settings.ts';
import { search } from './search.ts';
import { discover } from './discover.ts';
import { posts } from './posts.ts';

export type { SupportedLocale, TranslationDict } from './types.ts';

export const translations: Record<SupportedLocale, TranslationDict> = {
  ar: {
    ...common.ar,
    ...auth.ar,
    ...profile.ar,
    ...communities.ar,
    ...chat.ar,
    ...settings.ar,
    ...search.ar,
    ...discover.ar,
    ...posts.ar,
  },
  en: {
    ...common.en,
    ...auth.en,
    ...profile.en,
    ...communities.en,
    ...chat.en,
    ...settings.en,
    ...search.en,
    ...discover.en,
    ...posts.en,
  },
  ru: {
    ...common.ru,
    ...auth.ru,
    ...profile.ru,
    ...communities.ru,
    ...chat.ru,
    ...settings.ru,
    ...search.ru,
    ...discover.ru,
    ...posts.ru,
  },
};
