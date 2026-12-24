import { isAuthApiError } from '@supabase/supabase-js';

import { getErrorMessage } from '@/utils/errors';

export type LoginFailureAction = 'signup' | 'verify';

export type LoginFailure = {
  message: string;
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
      message: 'Confirm your Holberton email before signing in. Open the verification link, then try again.',
      action: 'verify',
    };
  }

  if (
    code === 'invalid_credentials' ||
    rawMessage.includes('invalid login credentials') ||
    rawMessage.includes('invalid credentials')
  ) {
    return {
      message: "We couldn't sign you in. Check your email and password, or create an account.",
      action: 'signup',
    };
  }

  if (code === 'over_request_rate_limit' || code === 'over_email_send_rate_limit') {
    return {
      message: 'Too many sign-in attempts. Wait a few minutes and try again.',
    };
  }

  if (code === 'user_banned') {
    return {
      message: 'This account cannot sign in right now. Contact campus staff if you need help.',
    };
  }

  return {
    message: "We couldn't sign you in. Please try again.",
  };
}
