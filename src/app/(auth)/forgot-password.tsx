import { Link } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AuthFormLayout } from '@/features/auth/AuthFormLayout';
import { useI18n } from '@/i18n';
import { sendPasswordReset } from '@/services/authService';
import { useTheme } from '@/theme';
import { localizeError } from '@/utils/errors';
import { formatEmailValidationError, validateEmail } from '@/utils/validation';

export default function ForgotPasswordScreen() {
  const { spacing } = useTheme();
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    const nextEmailError = formatEmailValidationError(validateEmail(email), t);
    setEmailError(nextEmailError);
    setError(undefined);

    if (nextEmailError) {
      return;
    }

    setLoading(true);
    try {
      await sendPasswordReset(email);
      setMessage(t('auth.resetSent'));
    } catch (resetError) {
      setError(localizeError(resetError, t, 'errors.sendReset'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthFormLayout>
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('auth.resetTitle')}</AppText>
        <AppText tone="secondary">{t('auth.resetSubtitle')}</AppText>
      </View>
      <Input
        label={t('auth.holbertonEmail')}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        error={emailError ?? error}
      />
      {message ? <AppText tone="success">{message}</AppText> : null}
      <Button label={t('auth.sendResetLink')} loading={loading} onPress={() => void handleSubmit()} />
      <Link href="/login">
        <AppText>{t('auth.backToSignIn')}</AppText>
      </Link>
    </AuthFormLayout>
  );
}
