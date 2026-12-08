import { SupportedLocale } from '../../../core/i18n/translations.ts';

const unitFormat = (locale: SupportedLocale, unit: 'day' | 'hour' | 'minute', value: number) =>
  new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'long' }).format(value);

/** "7 days" — locale-aware via Intl, no per-locale strings to maintain. */
export const formatDays = (days: number, locale: SupportedLocale): string => unitFormat(locale, 'day', days);

/** Coarse time left until `endsAt` ("6 days" / "5 hours" / "12 minutes"), or null once it has passed. */
export const formatTimeLeft = (endsAt: number, locale: SupportedLocale): string | null => {
  const ms = endsAt - Date.now();
  if (ms <= 0) return null;
  const minutes = Math.ceil(ms / 60000);
  if (minutes < 60) return unitFormat(locale, 'minute', minutes);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return unitFormat(locale, 'hour', hours);
  return unitFormat(locale, 'day', Math.floor(hours / 24));
};
