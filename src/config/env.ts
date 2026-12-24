const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '';
const supabasePublishableKey =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ??
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ??
  '';
const allowedEmailDomain = process.env.EXPO_PUBLIC_ALLOWED_EMAIL_DOMAIN?.trim().toLowerCase() ?? '';

export const env = {
  supabaseUrl,
  supabasePublishableKey,
  allowedEmailDomain,
} as const;

export function isSupabaseConfigured(): boolean {
  return env.supabaseUrl.length > 0 && env.supabasePublishableKey.length > 0;
}

export function isEmailDomainConfigured(): boolean {
  return env.allowedEmailDomain.length > 0;
}

export function getMissingConfigKeys(): string[] {
  const missing: string[] = [];

  if (!env.supabaseUrl) {
    missing.push('EXPO_PUBLIC_SUPABASE_URL');
  }

  if (!env.supabasePublishableKey) {
    missing.push('EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
  }

  if (!env.allowedEmailDomain) {
    missing.push('EXPO_PUBLIC_ALLOWED_EMAIL_DOMAIN');
  }

  return missing;
}
