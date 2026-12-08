import React, { createContext, useContext, useState, useEffect } from 'react';
import { SupportedLocale, translations, TranslationDict } from '../i18n/translations.ts';

interface LocaleContextType {
  locale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
  t: TranslationDict;
  dir: 'rtl' | 'ltr';
  localeLabel: string;
}

const LocaleContext = createContext<LocaleContextType>({
  locale: 'ar',
  setLocale: () => {},
  t: translations.ar,
  dir: 'rtl',
  localeLabel: 'AR',
});

const LOCALE_STORAGE_KEY = 'amino_user_locale';

export const LocaleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<SupportedLocale>(() => {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY) as SupportedLocale | null;
    if (saved && (saved === 'ar' || saved === 'en' || saved === 'ru')) {
      return saved;
    }
    return 'ar';
  });

  const setLocale = (newLocale: SupportedLocale) => {
    setLocaleState(newLocale);
    localStorage.setItem(LOCALE_STORAGE_KEY, newLocale);
  };

  const dir: 'rtl' | 'ltr' = locale === 'ar' ? 'rtl' : 'ltr';
  const localeLabel = locale.toUpperCase();

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = locale;
  }, [dir, locale]);

  return (
    <LocaleContext.Provider
      value={{
        locale,
        setLocale,
        t: translations[locale] || translations.ar,
        dir,
        localeLabel,
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
};

export const useLocale = () => useContext(LocaleContext);
