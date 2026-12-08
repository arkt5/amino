import { SupportedLocale } from '../i18n/translations.ts';

/**
 * Short, locale-aware "time ago" label (e.g. chat card's last-activity time)
 * via the platform's built-in Intl.RelativeTimeFormat — no invented
 * abbreviations, no new translation keys to maintain across locales.
 */
export function formatRelativeTime(timestamp: number, locale: SupportedLocale): string {
  const diffSec = Math.round((timestamp - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style: 'narrow' });

  const absSec = Math.abs(diffSec);
  if (absSec < 60) return rtf.format(diffSec, 'second');

  const diffMin = Math.round(diffSec / 60);
  if (Math.abs(diffMin) < 60) return rtf.format(diffMin, 'minute');

  const diffHour = Math.round(diffMin / 60);
  if (Math.abs(diffHour) < 24) return rtf.format(diffHour, 'hour');

  const diffDay = Math.round(diffHour / 24);
  if (Math.abs(diffDay) < 30) return rtf.format(diffDay, 'day');

  const diffMonth = Math.round(diffDay / 30);
  if (Math.abs(diffMonth) < 12) return rtf.format(diffMonth, 'month');

  const diffYear = Math.round(diffDay / 365);
  return rtf.format(diffYear, 'year');
}

/**
 * Day-separator label for a chat message ("Today" / "Yesterday" / a full date),
 * same Intl-over-invented-strings approach as formatRelativeTime above.
 */
export function formatMessageDayLabel(timestamp: number, locale: SupportedLocale): string {
  const startOfDay = (ms: number) => {
    const d = new Date(ms);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  };

  const diffDays = Math.round((startOfDay(timestamp) - startOfDay(Date.now())) / 86400000);

  if (diffDays === 0 || diffDays === -1) {
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    return rtf.format(diffDays, 'day');
  }

  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' }).format(timestamp);
}
