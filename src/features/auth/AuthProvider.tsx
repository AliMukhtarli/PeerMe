import type { Session, User } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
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

import { STORAGE_KEYS } from '@/config/app';
import { isSupabaseConfigured } from '@/config/env';
import {
  clearRecoveryParamsFromUrl,
  consumePasswordRecoveryUrl,
  isPasswordRecoveryUrl,
  type RecoveryLinkResult,
} from '@/features/auth/recoveryLinking';
import { useI18n } from '@/i18n';
import { authStorage } from '@/lib/authStorage';
import { getSupabaseClient } from '@/lib/supabase';
import { loadCurrentProfile } from '@/services/profileService';
import type { Profile } from '@/types/database';
import { localizeError } from '@/utils/errors';

export type RecoveryErrorReason = 'expired' | 'invalid' | 'failed' | 'interrupted';

type AuthContextValue = {
  isConfigured: boolean;
  isLoading: boolean;
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  profileError: string | null;
  isPasswordRecovery: boolean;
  recoveryError: RecoveryErrorReason | null;
  refreshProfile: () => Promise<void>;
  completePasswordRecovery: () => Promise<void>;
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
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const [recoveryError, setRecoveryError] = useState<RecoveryErrorReason | null>(null);
  const userIdRef = useRef<string | null>(null);
  const hydrateIdRef = useRef(0);
  const processedRecoveryUrlsRef = useRef(new Set<string>());
  const recoveryReadyRef = useRef(!isConfigured);
  const sessionReadyRef = useRef(!isConfigured);
  const linkingUrl = Linking.useLinkingURL();

  useEffect(() => {
    tRef.current = t;
  }, [t]);

  const syncLoading = useCallback(() => {
    if (recoveryReadyRef.current && sessionReadyRef.current) {
      setIsLoading(false);
    }
  }, []);

  const persistRecoveryFlag = useCallback(async (active: boolean) => {
    if (active) {
      await authStorage.setItem(STORAGE_KEYS.passwordRecovery, '1');
      return;
    }

    await authStorage.removeItem(STORAGE_KEYS.passwordRecovery);
  }, []);

  const applyRecoveryResult = useCallback(
    async (result: RecoveryLinkResult) => {
      if (result.status === 'ignored') {
        return;
      }

      if (result.status === 'recovered') {
        setIsPasswordRecovery(true);
        setRecoveryError(null);
        await persistRecoveryFlag(true);
        clearRecoveryParamsFromUrl();
        return;
      }

      setIsPasswordRecovery(true);
      setRecoveryError(result.reason);
      await persistRecoveryFlag(false);
      clearRecoveryParamsFromUrl();
    },
    [persistRecoveryFlag],
  );

  const handleRecoveryUrl = useCallback(
    async (url: string | null) => {
      if (!url || !isConfigured) {
        return;
      }

      const targetUrl = Linking.unwrapDevLaunchURL(url) || url;
      if (!isPasswordRecoveryUrl(targetUrl) || processedRecoveryUrlsRef.current.has(targetUrl)) {
        return;
      }

      processedRecoveryUrlsRef.current.add(targetUrl);
      const result = await consumePasswordRecoveryUrl(targetUrl);
      await applyRecoveryResult(result);
    },
    [applyRecoveryResult, isConfigured],
  );

  const completePasswordRecovery = useCallback(async () => {
    setIsPasswordRecovery(false);
    setRecoveryError(null);
    await persistRecoveryFlag(false);
  }, [persistRecoveryFlag]);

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
          sessionReadyRef.current = true;
          syncLoading();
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
          sessionReadyRef.current = true;
          syncLoading();
        }
      }
    }

    async function bootstrap() {
      const initialUrl = await Linking.getInitialURL();
      await handleRecoveryUrl(initialUrl);

      const storedRecovery = await authStorage.getItem(STORAGE_KEYS.passwordRecovery);
      const { data } = await supabase.auth.getSession();
      if (!mounted) {
        return;
      }

      if (storedRecovery === '1') {
        if (data.session) {
          setIsPasswordRecovery(true);
          setRecoveryError(null);
        } else {
          setIsPasswordRecovery(true);
          setRecoveryError('interrupted');
          await persistRecoveryFlag(false);
        }
      }

      recoveryReadyRef.current = true;
      await hydrate(data.session, true);
    }

    void bootstrap();

    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
        setRecoveryError(null);
        void persistRecoveryFlag(true);
      }

      if (event === 'SIGNED_OUT') {
        setIsPasswordRecovery(false);
        void persistRecoveryFlag(false);
      }

      void hydrate(nextSession, false);
    });

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, [handleRecoveryUrl, isConfigured, persistRecoveryFlag, syncLoading]);

  useEffect(() => {
    if (!isConfigured || !linkingUrl) {
      return;
    }

    void handleRecoveryUrl(linkingUrl);
  }, [handleRecoveryUrl, isConfigured, linkingUrl]);

  const value = useMemo<AuthContextValue>(
    () => ({
      isConfigured,
      isLoading,
      session,
      user: session?.user ?? null,
      profile,
      profileError,
      isPasswordRecovery,
      recoveryError,
      refreshProfile,
      completePasswordRecovery,
    }),
    [
      completePasswordRecovery,
      isConfigured,
      isLoading,
      isPasswordRecovery,
      profile,
      profileError,
      recoveryError,
      refreshProfile,
      session,
    ],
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
