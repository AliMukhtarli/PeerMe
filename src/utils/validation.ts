import { EDUCATION_PROGRAMS, type EducationProgramSlug } from '@/config/app';
import { isEmailDomainConfigured } from '@/config/env';
import type { TranslationKey } from '@/i18n';
import { isAllowedStudentEmail, normalizeEmail } from '@/utils/email';

export type FieldErrors<T extends string> = Partial<Record<T, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): TranslationKey | undefined {
  const normalized = normalizeEmail(email);

  if (!normalized) {
    return 'validation.emailRequired';
  }

  if (!EMAIL_PATTERN.test(normalized)) {
    return 'validation.emailInvalid';
  }

  if (!isEmailDomainConfigured()) {
    return 'validation.emailDomainMissing';
  }

  if (!isAllowedStudentEmail(normalized)) {
    return 'validation.emailDomain';
  }

  return undefined;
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
