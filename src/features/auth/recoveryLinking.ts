import * as Linking from 'expo-linking';

import { getSupabaseClient } from '@/lib/supabase';

export type RecoveryLinkResult =
  | { status: 'ignored' }
  | { status: 'recovered' }
  | { status: 'error'; reason: 'expired' | 'invalid' | 'failed' };

const VERIFICATION_TYPES = new Set(['signup', 'email', 'invite', 'magiclink', 'email_change']);

function collectAuthParams(url: string): Record<string, string> {
  const params: Record<string, string> = {};
  const parsed = Linking.parse(url);

  if (parsed.queryParams) {
    for (const [key, value] of Object.entries(parsed.queryParams)) {
      if (typeof value === 'string') {
        params[key] = value;
      }
    }
  }

  const queryStart = url.indexOf('?');
  const hashStart = url.indexOf('#');
  const segments = [
    queryStart >= 0 ? url.slice(queryStart + 1, hashStart >= 0 ? hashStart : undefined) : '',
    hashStart >= 0 ? url.slice(hashStart + 1) : '',
  ];

  for (const segment of segments) {
    const search = new URLSearchParams(segment);
    search.forEach((value, key) => {
      params[key] = value;
    });
  }

  return params;
}

function getUrlPath(url: string): string {
  const parsed = Linking.parse(url);
  return `/${parsed.path ?? ''}`.replace(/\/+/g, '/');
}

function isRecoveryPath(url: string): boolean {
  return getUrlPath(url).includes('reset-password');
}

function classifyRecoveryError(params: Record<string, string>): RecoveryLinkResult | null {
  const errorCode = (params.error_code ?? params.error ?? '').toLowerCase();
  const description = (params.error_description ?? '').toLowerCase();

  if (!errorCode && !params.error) {
    return null;
  }

  if (errorCode.includes('otp_expired') || description.includes('expired')) {
    return { status: 'error', reason: 'expired' };
  }

  if (description.includes('invalid') || description.includes('already') || description.includes('used')) {
    return { status: 'error', reason: 'invalid' };
  }

  return { status: 'error', reason: 'failed' };
}

export function getPasswordRecoveryRedirectUrl(): string {
  return Linking.createURL('reset-password');
}

export function isPasswordRecoveryUrl(url: string): boolean {
  const params = collectAuthParams(url);
  const type = (params.type ?? '').toLowerCase();

  if (VERIFICATION_TYPES.has(type)) {
    return false;
  }

  if (type === 'recovery') {
    return true;
  }

  return isRecoveryPath(url) && Boolean(params.code || params.access_token || params.token_hash || params.error || params.error_code);
}

export async function consumePasswordRecoveryUrl(url: string): Promise<RecoveryLinkResult> {
  if (!isPasswordRecoveryUrl(url)) {
    return { status: 'ignored' };
  }

  const params = collectAuthParams(url);
  const linkError = classifyRecoveryError(params);
  if (linkError) {
    return linkError;
  }

  const supabase = getSupabaseClient();

  try {
    if (params.code) {
      const { error } = await supabase.auth.exchangeCodeForSession(params.code);
      if (error) {
        return classifyAuthFailure(error.message);
      }
      return { status: 'recovered' };
    }

    if (params.token_hash) {
      const { error } = await supabase.auth.verifyOtp({
        type: 'recovery',
        token_hash: params.token_hash,
      });
      if (error) {
        return classifyAuthFailure(error.message);
      }
      return { status: 'recovered' };
    }

    if (params.access_token && params.refresh_token) {
      const { error } = await supabase.auth.setSession({
        access_token: params.access_token,
        refresh_token: params.refresh_token,
      });
      if (error) {
        return classifyAuthFailure(error.message);
      }
      return { status: 'recovered' };
    }

    return { status: 'error', reason: 'invalid' };
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    return classifyAuthFailure(message);
  }
}

function classifyAuthFailure(message: string): RecoveryLinkResult {
  const normalized = message.toLowerCase();

  if (normalized.includes('expired')) {
    return { status: 'error', reason: 'expired' };
  }

  if (normalized.includes('invalid') || normalized.includes('already') || normalized.includes('used')) {
    return { status: 'error', reason: 'invalid' };
  }

  return { status: 'error', reason: 'failed' };
}

export function clearRecoveryParamsFromUrl(): void {
  if (typeof window === 'undefined' || typeof window.history?.replaceState !== 'function') {
    return;
  }

  const cleanUrl = `${window.location.origin}${window.location.pathname}`;
  window.history.replaceState({}, '', cleanUrl);
}
