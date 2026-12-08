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

  for (const [key, value] of Object.entries(dictionary)) {
    if (typeof value !== 'string' || value.trim().length === 0) {
      errors.push(`${locale}.${key}: translation must be a non-empty string`);
    }
  }
}

if (errors.length) {
  console.error('Translation check failed:\n' + errors.map((error) => `- ${error}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Translation check passed: ${referenceKeys.length} keys across ${expectedLocales.join(', ')}.`);
}
