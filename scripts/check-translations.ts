import { translations } from '../src/core/i18n/translations/index.ts';

const expectedLocales = ['ar', 'en', 'ru'] as const;
const actualLocales = Object.keys(translations).sort();
const expectedSorted = [...expectedLocales].sort();

if (JSON.stringify(actualLocales) !== JSON.stringify(expectedSorted)) {
  throw new Error(`Translation locales mismatch. Expected ${expectedSorted.join(', ')}, found ${actualLocales.join(', ')}.`);
}

const referenceKeys = Object.keys(translations.ar).sort();
const errors: string[] = [];

for (const locale of expectedLocales) {
  const dictionary = translations[locale];
  const keys = Object.keys(dictionary).sort();
  const missing = referenceKeys.filter((key) => !Object.hasOwn(dictionary, key));
  const extra = keys.filter((key) => !Object.hasOwn(translations.ar, key));

  if (missing.length) errors.push(`${locale}: missing keys: ${missing.join(', ')}`);
  if (extra.length) errors.push(`${locale}: extra keys: ${extra.join(', ')}`);

  // Top-level keys that may legitimately be empty in some locales: they are
  // word-order prefix/suffix fragments joined via `.filter(Boolean)` at their
  // call sites, so e.g. English chatSystemLeftPrefix="" with suffix
  // "left the conversation" correctly renders "Name left the conversation".
  const allowEmptyKeys = new Set([
    'chatSystemLeftPrefix',
    'chatBanConfirmDescPrefix',
    'chatBannedHoursRemainingPrefix',
  ]);

  const validateValue = (path: string, referenceValue: unknown, value: unknown): void => {
    if (referenceValue !== null && typeof referenceValue === 'object') {
      if (value === null || typeof value !== 'object') {
        errors.push(`${locale}.${path}: translation must be a non-empty string`);
        return;
      }
      for (const [childKey, childReference] of Object.entries(referenceValue)) {
        if (!Object.hasOwn(value, childKey)) {
          errors.push(`${locale}: missing keys: ${path}.${childKey}`);
        } else {
          validateValue(`${path}.${childKey}`, childReference, (value as Record<string, unknown>)[childKey]);
        }
      }
      return;
    }
    const topLevelKey = path.split('.')[0];
    if (typeof value !== 'string' || (value.trim().length === 0 && !allowEmptyKeys.has(topLevelKey))) {
      errors.push(`${locale}.${path}: translation must be a non-empty string`);
    }
  };

  for (const [key, value] of Object.entries(dictionary)) {
    validateValue(key, (translations.ar as Record<string, unknown>)[key], value);
  }
}

if (errors.length) {
  console.error('Translation check failed:\n' + errors.map((error) => `- ${error}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Translation check passed: ${referenceKeys.length} keys across ${expectedLocales.join(', ')}.`);
}
