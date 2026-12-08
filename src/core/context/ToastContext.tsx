import React, { createContext, useContext, useState, useCallback, useEffect, useRef, ReactNode } from 'react';
import { Toast, ToastType } from '../components/Toast.tsx';
import { useLocale } from './LocaleContext.tsx';
import { TranslationDict } from '../i18n/translations.ts';

type TranslationKey = keyof TranslationDict;

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
  showToastKey: (key: TranslationKey, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

interface ToastState {
  message: string;
  type: ToastType;
}

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toast, setToast] = useState<ToastState | null>(null);
  const { t } = useLocale();

  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    },
    []
  );

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    // A newer toast replaces the current one, so the older toast's timer must not hide it early.
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    setToast({ message, type });
    hideTimerRef.current = setTimeout(() => {
      setToast(null);
      hideTimerRef.current = null;
    }, 3500);
  }, []);

  const showToastKey = useCallback(
    (key: TranslationKey, type: ToastType = 'success') => {
      const translated = (t[key] as string) || String(key);
      showToast(translated, type);
    },
    [t, showToast]
  );

  return (
    <ToastContext.Provider value={{ showToast, showToastKey }}>
      {children}
      {toast && <Toast message={toast.message} type={toast.type} />}
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
