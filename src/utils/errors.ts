import { isTranslationKey } from '@/i18n/translate';
import type { TranslationKey } from '@/i18n';

export function getErrorMessage(error: unknown, fallback = 'common.genericError'): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (typeof error === 'object' && error !== null && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string' && message.length > 0) {
      return message;
    }
  }

  return fallback;
}

export function localizeError(
  error: unknown,
  t: (key: TranslationKey) => string,
  fallback: TranslationKey,
): string {
  const raw = getErrorMessage(error, fallback);

  if (isTranslationKey(raw)) {
    return t(raw);
  }

  return t(fallback);
}
