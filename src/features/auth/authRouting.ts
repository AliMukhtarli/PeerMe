import type { Session, User } from '@supabase/supabase-js';

import { isEmailVerified, isProfileReady } from '@/features/auth/AuthProvider';
import type { Profile } from '@/types/database';

export type AuthDestination = '/login' | '/verify-email' | '/complete-profile' | '/(app)/(tabs)';

export function getAuthDestination(params: {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
}): AuthDestination {
  if (!params.session) {
    return '/login';
  }

  if (!isEmailVerified(params.user)) {
    return '/verify-email';
  }

  if (!isProfileReady(params.profile)) {
    return '/complete-profile';
  }

  return '/(app)/(tabs)';
}
