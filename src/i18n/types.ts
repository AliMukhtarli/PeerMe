import type { TranslationTree } from '@/i18n/en';

type Join<K extends string, P extends string> = `${K}.${P}`;

type NestedKeyOf<T> = {
  [K in keyof T & string]: T[K] extends string ? K : Join<K, NestedKeyOf<T[K]>>;
}[keyof T & string];

export type TranslationKey = NestedKeyOf<TranslationTree>;

export type TranslationValues = Record<string, string | number>;

export const APP_LANGUAGES = ['az', 'en', 'ru'] as const;

export type AppLanguage = (typeof APP_LANGUAGES)[number];

export function isAppLanguage(value: string | null | undefined): value is AppLanguage {
  return value === 'az' || value === 'en' || value === 'ru';
}
