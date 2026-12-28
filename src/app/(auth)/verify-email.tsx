import { Link, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AuthFormLayout } from '@/features/auth/AuthFormLayout';
import { useI18n } from '@/i18n';
import { resendVerificationEmail } from '@/services/authService';
import { useTheme } from '@/theme';
import { localizeError } from '@/utils/errors';
import { formatEmailValidationError, validateEmail } from '@/utils/validation';

export default function VerifyEmailScreen() {
  const { spacing } = useTheme();
  const { t } = useI18n();
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  async function handleResend() {
    const nextEmailError = formatEmailValidationError(validateEmail(email), t);
    if (nextEmailError) {
      setEmailError(nextEmailError);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    setEmailError(undefined);
    try {
      await resendVerificationEmail(email);
      setMessage(t('auth.verificationSent'));
    } catch (resendError) {
      setError(localizeError(resendError, t, 'errors.resendVerification'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthFormLayout>
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('auth.verifyTitle')}</AppText>
        <AppText tone="secondary">{t('auth.verifySubtitle')}</AppText>
      </View>
      <Input
        label={t('auth.holbertonEmail')}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        error={emailError ?? error ?? undefined}
      />
      {message ? <AppText tone="success">{message}</AppText> : null}
      <Button label={t('auth.resendVerification')} loading={loading} onPress={() => void handleResend()} />
      <Link href="/login">
        <AppText>{t('auth.backToSignIn')}</AppText>
      </Link>
    </AuthFormLayout>
  );
}
