import { router } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { BrandMark } from '@/components/layout/BrandMark';
import { Button } from '@/components/ui/Button';
import { ErrorState, LoadingState } from '@/components/ui/Feedback';
import { LanguageSelector } from '@/components/ui/LanguageSelector';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { ConfigRequiredScreen } from '@/features/auth/ConfigRequiredScreen';
import { useAuth } from '@/features/auth/AuthProvider';
import { getAuthDestination } from '@/features/auth/authRouting';
import { useI18n } from '@/i18n';
import { signOut } from '@/services/authService';
import { useTheme } from '@/theme';

export function AuthGateScreen() {
  const { isConfigured, isLoading, session, user, profile, profileError, isPasswordRecovery, refreshProfile } = useAuth();
  const { colors, spacing } = useTheme();
  const { t } = useI18n();

  useEffect(() => {
    if (!isConfigured || isLoading) {
      return;
    }

    if (isPasswordRecovery) {
      router.replace('/reset-password');
      return;
    }

    if (profileError) {
      return;
    }

    router.replace(getAuthDestination({ session, user, profile, isPasswordRecovery }));
  }, [isConfigured, isLoading, isPasswordRecovery, profileError, session, user, profile]);

  if (!isConfigured) {
    return <ConfigRequiredScreen />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: spacing.lg }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <BrandMark compact />
        <ThemeToggle />
      </View>
      <View style={{ marginTop: spacing.md }}>
        <LanguageSelector />
      </View>
      <View style={{ flex: 1, justifyContent: 'center', gap: spacing.md }}>
        {profileError ? (
          <>
            <ErrorState
              title={t('auth.unableToOpen')}
              description={profileError}
              onRetry={() => {
                void refreshProfile();
              }}
            />
            {session ? <Button label={t('common.signOut')} variant="secondary" onPress={() => void signOut()} /> : null}
          </>
        ) : (
          <LoadingState label={isLoading ? t('auth.checkingSession') : t('auth.opening')} />
        )}
      </View>
    </View>
  );
}
