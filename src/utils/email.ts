import { env, isEmailDomainConfigured } from '@/config/env';

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function getEmailDomain(email: string): string | null {
  const normalized = normalizeEmail(email);
  const atIndex = normalized.lastIndexOf('@');

  if (atIndex <= 0 || atIndex === normalized.length - 1) {
    return null;
  }

  return normalized.slice(atIndex + 1);
}

export function isAllowedStudentEmail(email: string): boolean {
  if (!isEmailDomainConfigured()) {
    return false;
  }

  return getEmailDomain(email) === env.allowedEmailDomain;
}
