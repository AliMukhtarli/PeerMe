import { env, isEmailDomainConfigured } from '@/config/env';

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function getAllowedEmailDomain(): string {
  return env.allowedEmailDomain;
}

export function splitEmail(email: string): { localPart: string; domain: string } | null {
  const trimmed = email.trim();
  const atIndex = trimmed.lastIndexOf('@');

  if (atIndex < 0) {
    return null;
  }

  return {
    localPart: trimmed.slice(0, atIndex),
    domain: trimmed.slice(atIndex + 1),
  };
}

export function getEmailDomain(email: string): string | null {
  const parts = splitEmail(email);

  if (!parts || !parts.localPart || !parts.domain) {
    return null;
  }

  return parts.domain.toLowerCase();
}

export function isAllowedStudentEmail(email: string): boolean {
  if (!isEmailDomainConfigured()) {
    return false;
  }

  return getEmailDomain(email) === env.allowedEmailDomain;
}

export function damerauLevenshtein(left: string, right: string): number {
  const rows = left.length + 1;
  const cols = right.length + 1;
  const matrix = Array.from({ length: rows }, () => Array<number>(cols).fill(0));

  for (let i = 0; i < rows; i += 1) {
    const row = matrix[i];
    if (row) {
      row[0] = i;
    }
  }

  const firstRow = matrix[0];
  if (firstRow) {
    for (let j = 0; j < cols; j += 1) {
      firstRow[j] = j;
    }
  }

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = left[i - 1] === right[j - 1] ? 0 : 1;
      const currentRow = matrix[i];
      const previousRow = matrix[i - 1];
      const transpositionRow = matrix[i - 2];

      if (!currentRow || !previousRow) {
        continue;
      }

      const deletion = (previousRow[j] ?? 0) + 1;
      const insertion = (currentRow[j - 1] ?? 0) + 1;
      const substitution = (previousRow[j - 1] ?? 0) + cost;
      currentRow[j] = Math.min(deletion, insertion, substitution);

      if (
        i > 1 &&
        j > 1 &&
        transpositionRow &&
        left[i - 1] === right[j - 2] &&
        left[i - 2] === right[j - 1]
      ) {
        currentRow[j] = Math.min(currentRow[j] ?? 0, (transpositionRow[j - 2] ?? 0) + 1);
      }
    }
  }

  return matrix[left.length]?.[right.length] ?? Math.max(left.length, right.length);
}

export function isLikelyDomainTypo(domain: string, allowedDomain: string): boolean {
  const normalizedDomain = domain.trim().toLowerCase();
  const normalizedAllowed = allowedDomain.trim().toLowerCase();

  if (!normalizedDomain || !normalizedAllowed || normalizedDomain === normalizedAllowed) {
    return false;
  }

  const distance = damerauLevenshtein(normalizedDomain, normalizedAllowed);
  return distance > 0 && distance <= 2;
}
