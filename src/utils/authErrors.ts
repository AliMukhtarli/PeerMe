import { isAuthApiError } from '@supabase/supabase-js';

import type { TranslationKey } from '@/i18n';
import { getErrorMessage } from '@/utils/errors';

export type LoginFailureAction = 'signup' | 'verify';

export type LoginFailure = {
  messageKey: TranslationKey;
  action?: LoginFailureAction;
};

function getAuthErrorCode(error: unknown): string | undefined {
  if (isAuthApiError(error) && error.code) {
    return error.code;
  }

  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }

  return undefined;
}

export function getLoginFailure(error: unknown): LoginFailure {
  const code = getAuthErrorCode(error);
  const rawMessage = getErrorMessage(error, '').toLowerCase();

  if (code === 'email_not_confirmed' || rawMessage.includes('email not confirmed')) {
    return {
      messageKey: 'errors.loginUnconfirmed',
      action: 'verify',
    };
  }

  if (
    code === 'invalid_credentials' ||
    rawMessage.includes('invalid login credentials') ||
    rawMessage.includes('invalid credentials')
  ) {
    return {
      messageKey: 'errors.loginInvalid',
      action: 'signup',
    };
  }

  if (code === 'over_request_rate_limit' || code === 'over_email_send_rate_limit') {
    return {
      messageKey: 'errors.loginRateLimit',
    };
  }

  if (code === 'user_banned') {
    return {
      messageKey: 'errors.loginBanned',
    };
  }

  return {
    messageKey: 'errors.loginFailed',
  };
}

export function getPasswordUpdateFailure(error: unknown): TranslationKey {
  const code = getAuthErrorCode(error);
  const rawMessage = getErrorMessage(error, '').toLowerCase();

  if (code === 'same_password' || rawMessage.includes('different from the old password')) {
    return 'errors.passwordSame';
  }

  if (code === 'weak_password' || rawMessage.includes('at least') || rawMessage.includes('weak')) {
    return 'validation.passwordLength';
  }

  if (
    rawMessage.includes('expired') ||
    rawMessage.includes('session') ||
    rawMessage.includes('jwt') ||
    code === 'session_not_found'
  ) {
    return 'errors.recoveryExpired';
  }

  return 'errors.updatePassword';
}

export function getRecoveryLinkFailure(reason: 'expired' | 'invalid' | 'failed' | 'interrupted'): TranslationKey {
  if (reason === 'expired') {
    return 'errors.recoveryExpired';
  }

  if (reason === 'invalid') {
    return 'errors.recoveryInvalid';
  }

  if (reason === 'interrupted') {
    return 'errors.recoveryInterrupted';
  }

  return 'errors.recoveryFailed';
}
