import { SupportedLocale } from '../i18n/translations.ts';

// Unicode ranges for Arabic and Cyrillic scripts
const ARABIC_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const CYRILLIC_REGEX = /[\u0400-\u04FF\u0500-\u052F\u2DE0-\u2DFF\uA640-\uA69F]/;
const LETTER_REGEX = /\p{L}/u;

/**
 * Detects the locale ('ar' | 'en' | 'ru') of any text based on its first alphabetical character,
 * ignoring spaces, numbers, punctuation, and emojis.
 * - Arabic letters => 'ar'
 * - Cyrillic (Russian) letters => 'ru'
 * - Any other letter => 'en'
 */
export function detectTextLocale(text: string): SupportedLocale {
  if (!text) return 'en';

  for (const char of text) {
    if (LETTER_REGEX.test(char)) {
      if (ARABIC_REGEX.test(char)) {
        return 'ar';
      }
      if (CYRILLIC_REGEX.test(char)) {
        return 'ru';
      }
      return 'en';
    }
  }

  // Fallback if no letters are present
  return 'en';
}
