import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import { Platform, View } from 'react-native';

import { STORAGE_KEYS } from '@/config/app';
import { detectPreferredLanguage } from '@/i18n/detectLanguage';
import { localeForLanguage, translate } from '@/i18n/translate';
import { isAppLanguage, type AppLanguage, type TranslationKey, type TranslationValues } from '@/i18n/types';
import { useTheme } from '@/theme';
import { formatDateTimeInBaku } from '@/utils/bakuDateTime';

type I18nContextValue = {
  language: AppLanguage;
  locale: string;
  setLanguage: (language: AppLanguage) => void;
  t: (key: TranslationKey, values?: TranslationValues) => string;
  formatDateTime: (value: string | Date) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: PropsWithChildren) {
  const [language, setLanguageState] = useState<AppLanguage>('en');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;

    AsyncStorage.getItem(STORAGE_KEYS.languagePreference)
      .then((stored) => {
        if (!mounted) {
          return;
        }

        if (isAppLanguage(stored)) {
          setLanguageState(stored);
          return;
        }

        const detected = detectPreferredLanguage();
        setLanguageState(detected);
        void AsyncStorage.setItem(STORAGE_KEYS.languagePreference, detected);
      })
      .finally(() => {
        if (mounted) {
          setHydrated(true);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = useCallback((next: AppLanguage) => {
    setLanguageState(next);
    void AsyncStorage.setItem(STORAGE_KEYS.languagePreference, next);
  }, []);

  const t = useCallback(
    (key: TranslationKey, values?: TranslationValues) => translate(language, key, values),
    [language],
  );

  const formatDateTime = useCallback(
    (value: string | Date) => formatDateTimeInBaku(value, localeForLanguage(language)),
    [language],
  );

  const contextValue = useMemo<I18nContextValue>(
    () => ({
      language,
      locale: localeForLanguage(language),
      setLanguage,
      t,
      formatDateTime,
    }),
    [formatDateTime, language, setLanguage, t],
  );

  if (!hydrated) {
    return <HydrationPlaceholder />;
  }

  return <I18nContext.Provider value={contextValue}>{children}</I18nContext.Provider>;
}

function HydrationPlaceholder() {
  const { colors } = useTheme();
  return <View style={{ flex: 1, backgroundColor: colors.background }} />;
}

export function useI18n(): I18nContextValue {
  const value = useContext(I18nContext);

  if (!value) {
    throw new Error('useI18n must be used within I18nProvider');
  }

  return value;
}
