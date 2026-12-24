import { getLocales } from 'expo-localization';

import type { AppLanguage } from '@/i18n/types';

export function detectPreferredLanguage(): AppLanguage {
  const code = getLocales()[0]?.languageCode?.toLowerCase();

  if (code === 'az' || code === 'ru') {
    return code;
  }

  return 'en';
}
