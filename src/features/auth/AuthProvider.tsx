import type { Session, User } from '@supabase/supabase-js';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import { isSupabaseConfigured } from '@/config/env';
import { getSupabaseClient } from '@/lib/supabase';
import { loadCurrentProfile } from '@/services/profileService';
import type { Profile } from '@/types/database';
import { useI18n } from '@/i18n';
import { localizeError } from '@/utils/errors';

type AuthContextValue = {
  isConfigured: boolean;
  isLoading: boolean;
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  profileError: string | null;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const { t } = useI18n();
  const tRef = useRef(t);
  const isConfigured = isSupabaseConfigured();
  const [isLoading, setIsLoading] = useState(isConfigured);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const userIdRef = useRef<string | null>(null);
  const hydrateIdRef = useRef(0);

  useEffect(() => {
    tRef.current = t;
  }, [t]);

  const loadProfileForUser = useCallback(async (userId: string | null) => {
    if (!userId) {
      setProfile(null);
      setProfileError(null);
      return;
    }

    try {
      const nextProfile = await loadCurrentProfile(userId);
      setProfile(nextProfile);
      setProfileError(nextProfile ? null : tRef.current('errors.profileMissing'));
    } catch (error) {
      setProfile(null);
      setProfileError(localizeError(error, tRef.current, 'errors.loadProfile'));
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    await loadProfileForUser(session?.user.id ?? null);
  }, [loadProfileForUser, session]);

  useEffect(() => {
    if (!isConfigured) {
      return;
    }

    const supabase = getSupabaseClient();
    let mounted = true;

    async function hydrate(nextSession: Session | null, showLoading: boolean) {
      const hydrateId = hydrateIdRef.current + 1;
      hydrateIdRef.current = hydrateId;
      const nextUserId = nextSession?.user.id ?? null;
      const identityChanged = nextUserId !== userIdRef.current;

      if (showLoading || identityChanged) {
        setIsLoading(true);
      }

      setSession(nextSession);

      if (!nextUserId) {
        userIdRef.current = null;
        if (mounted && hydrateId === hydrateIdRef.current) {
          setProfile(null);
          setProfileError(null);
          setIsLoading(false);
        }
        return;
      }

      try {
        const nextProfile = await loadCurrentProfile(nextUserId);

        if (!mounted || hydrateId !== hydrateIdRef.current) {
          return;
        }

        userIdRef.current = nextUserId;
        setProfile(nextProfile);
        setProfileError(nextProfile ? null : tRef.current('errors.profileMissing'));
      } catch (error) {
        if (!mounted || hydrateId !== hydrateIdRef.current) {
          return;
        }

        userIdRef.current = nextUserId;
        setProfile(null);
        setProfileError(localizeError(error, tRef.current, 'errors.loadProfile'));
      } finally {
        if (mounted && hydrateId === hydrateIdRef.current) {
          setIsLoading(false);
        }
      }
    }

    void supabase.auth.getSession().then(({ data }) => hydrate(data.session, true));

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void hydrate(nextSession, false);
    });

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, [isConfigured]);

  const value = useMemo<AuthContextValue>(
    () => ({
      isConfigured,
      isLoading,
      session,
      user: session?.user ?? null,
      profile,
      profileError,
      refreshProfile,
    }),
    [isConfigured, isLoading, session, profile, profileError, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return value;
}

export function isEmailVerified(user: User | null): boolean {
  return Boolean(user?.email_confirmed_at);
}

export function isProfileReady(profile: Profile | null): boolean {
  return Boolean(profile?.profile_completed && profile.avatar_path);
}
