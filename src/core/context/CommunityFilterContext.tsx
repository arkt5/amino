import React, { createContext, useContext, useState } from 'react';
import { SupportedLocale } from '../i18n/translations.ts';
import { useLocale } from './LocaleContext.tsx';

const COMMUNITY_FILTER_STORAGE_KEY = 'amino_community_filter';

interface CommunityFilterContextType {
  communityType: SupportedLocale;
  setCommunityType: (type: SupportedLocale) => void;
}

const CommunityFilterContext = createContext<CommunityFilterContextType>({
  communityType: 'ar',
  setCommunityType: () => {},
});

export const CommunityFilterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { locale } = useLocale();

  // Initialize from localStorage safely, falling back to current site locale
  const [communityType, setCommunityTypeState] = useState<SupportedLocale>(() => {
    try {
      const stored = localStorage.getItem(COMMUNITY_FILTER_STORAGE_KEY);
      if (stored === 'ar' || stored === 'en' || stored === 'ru') {
        return stored as SupportedLocale;
      }
    } catch (e) {
      console.warn('Failed to read community filter from localStorage:', e);
    }
    return locale;
  });

  const setCommunityType = (type: SupportedLocale) => {
    setCommunityTypeState(type);
    try {
      localStorage.setItem(COMMUNITY_FILTER_STORAGE_KEY, type);
    } catch (e) {
      console.warn('Failed to save community filter to localStorage:', e);
    }
  };

  return (
    <CommunityFilterContext.Provider
      value={{
        communityType,
        setCommunityType,
      }}
    >
      {children}
    </CommunityFilterContext.Provider>
  );
};

export const useCommunityFilter = () => useContext(CommunityFilterContext);

