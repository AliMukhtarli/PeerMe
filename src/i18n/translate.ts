import { az } from '@/i18n/az';
import { en, type TranslationTree } from '@/i18n/en';
import { ru } from '@/i18n/ru';
import type { AppLanguage, TranslationKey, TranslationValues } from '@/i18n/types';

const dictionaries: Record<AppLanguage, TranslationTree> = {
  az,
  en,
  ru,
};

function readPath(tree: TranslationTree, key: TranslationKey): string {
  const parts = key.split('.');
  let current: unknown = tree;

  for (const part of parts) {
    if (typeof current !== 'object' || current === null || !(part in current)) {
      return key;
    }

    current = (current as Record<string, unknown>)[part];
  }

  return typeof current === 'string' ? current : key;
}

export function translate(language: AppLanguage, key: TranslationKey, values?: TranslationValues): string {
  const template = readPath(dictionaries[language], key);

  if (!values) {
    return template;
  }

  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = values[name];
    return value === undefined ? match : String(value);
  });
}

const translationKeys = new Set<string>();

function collectKeys(tree: unknown, prefix = ''): void {
  if (typeof tree !== 'object' || tree === null) {
    return;
  }

  for (const [key, child] of Object.entries(tree)) {
    const next = prefix ? `${prefix}.${key}` : key;
    if (typeof child === 'string') {
      translationKeys.add(next);
    } else {
      collectKeys(child, next);
    }
  }
}

collectKeys(en);

export function isTranslationKey(value: string): value is TranslationKey {
  return translationKeys.has(value);
}

export function localeForLanguage(language: AppLanguage): string {
  if (language === 'az') {
    return 'az-AZ';
  }

  if (language === 'ru') {
    return 'ru-RU';
  }

  return 'en-GB';
}
