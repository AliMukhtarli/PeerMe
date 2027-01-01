import type { Session, User } from '@supabase/supabase-js';

import { isEmailVerified, isProfileReady } from '@/features/auth/AuthProvider';
import type { Profile } from '@/types/database';

export type AuthDestination = '/login' | '/verify-email' | '/complete-profile' | '/reset-password' | '/(app)/(tabs)';

export function getAuthDestination(params: {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  isPasswordRecovery?: boolean;
}): AuthDestination {
  if (params.isPasswordRecovery) {
    return '/reset-password';
  }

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
