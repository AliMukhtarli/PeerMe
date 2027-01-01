import { EDUCATION_PROGRAMS, type EducationProgramSlug } from '@/config/app';
import { isEmailDomainConfigured } from '@/config/env';
import type { TranslationKey, TranslationValues } from '@/i18n/types';
import { getAllowedEmailDomain, isLikelyDomainTypo } from '@/utils/email';

export type FieldErrors<T extends string> = Partial<Record<T, string>>;

export type EmailValidationError = {
  key: TranslationKey;
  values?: TranslationValues;
};

const LOCAL_PART_PATTERN = /^[a-z0-9](?:[a-z0-9._-]*[a-z0-9])?$/i;
const DOMAIN_PATTERN = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i;

export function validateEmail(email: string): EmailValidationError | undefined {
  const trimmed = email.trim();

  if (!trimmed) {
    return { key: 'validation.emailRequired' };
  }

  if (!trimmed.includes('@')) {
    return { key: 'validation.emailMissingAt' };
  }

  const atMatches = trimmed.match(/@/g) ?? [];
  if (atMatches.length > 1) {
    return { key: 'validation.emailMultipleAt' };
  }

  const atIndex = trimmed.indexOf('@');
  const localPart = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);

  if (!localPart) {
    return { key: 'validation.emailMissingUsername' };
  }

  if (/\s/.test(localPart) || !LOCAL_PART_PATTERN.test(localPart)) {
    return { key: 'validation.emailInvalidUsername' };
  }

  if (!domain) {
    return {
      key: 'validation.emailMissingDomain',
      values: { correct: `@${getAllowedEmailDomain() || 'holbertonstudents.com'}` },
    };
  }

  if (/\s/.test(domain) || !DOMAIN_PATTERN.test(domain)) {
    return {
      key: 'validation.emailInvalidDomain',
      values: { correct: `@${getAllowedEmailDomain() || 'holbertonstudents.com'}` },
    };
  }

  if (!isEmailDomainConfigured()) {
    return { key: 'validation.emailDomainMissing' };
  }

  const normalizedDomain = domain.toLowerCase();
  const allowedDomain = getAllowedEmailDomain();

  if (normalizedDomain === allowedDomain) {
    return undefined;
  }

  if (isLikelyDomainTypo(normalizedDomain, allowedDomain)) {
    return {
      key: 'validation.emailDomainTypo',
      values: {
        entered: `@${normalizedDomain}`,
        correct: `@${allowedDomain}`,
      },
    };
  }

  return {
    key: 'validation.emailDomain',
    values: {
      entered: `@${normalizedDomain}`,
      correct: `@${allowedDomain}`,
    },
  };
}

export function formatEmailValidationError(
  error: EmailValidationError | undefined,
  t: (key: TranslationKey, values?: TranslationValues) => string,
): string | undefined {
  if (!error) {
    return undefined;
  }

  return t(error.key, error.values);
}

export function validatePassword(password: string): TranslationKey | undefined {
  if (!password) {
    return 'validation.passwordRequired';
  }

  if (password.length < 8) {
    return 'validation.passwordLength';
  }

  return undefined;
}

export function validatePasswordConfirmation(
  password: string,
  confirmation: string,
): TranslationKey | undefined {
  if (!confirmation) {
    return 'validation.passwordConfirmRequired';
  }

  if (password !== confirmation) {
    return 'validation.passwordMismatch';
  }

  return undefined;
}

export function validateRequiredName(value: string, field: 'firstName' | 'lastName'): TranslationKey | undefined {
  if (!value.trim()) {
    return field === 'firstName' ? 'validation.firstNameRequired' : 'validation.lastNameRequired';
  }

  if (value.trim().length < 2) {
    return field === 'firstName' ? 'validation.firstNameLength' : 'validation.lastNameLength';
  }

  return undefined;
}

export function validateProgram(slug: string): slug is EducationProgramSlug {
  return EDUCATION_PROGRAMS.some((program) => program.slug === slug);
}
