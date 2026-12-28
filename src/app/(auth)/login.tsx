import { Link, router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AuthFormLayout } from '@/features/auth/AuthFormLayout';
import { useI18n, type TranslationKey } from '@/i18n';
import { signInWithEmail } from '@/services/authService';
import { useTheme } from '@/theme';
import { getLoginFailure, type LoginFailureAction } from '@/utils/authErrors';
import { formatEmailValidationError, validateEmail, validatePassword } from '@/utils/validation';

export default function LoginScreen() {
  const { spacing } = useTheme();
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: TranslationKey; form?: TranslationKey }>({});
  const [failureAction, setFailureAction] = useState<LoginFailureAction | undefined>();
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    const nextErrors = {
      email: formatEmailValidationError(validateEmail(email), t),
      password: validatePassword(password),
    };
    setErrors(nextErrors);
    setFailureAction(undefined);

    if (nextErrors.email || nextErrors.password) {
      return;
    }

    setLoading(true);
    try {
      await signInWithEmail(email, password);
      router.replace('/');
    } catch (error) {
      const failure = getLoginFailure(error);
      setErrors({ form: failure.messageKey });
      setFailureAction(failure.action);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthFormLayout>
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('auth.signIn')}</AppText>
        <AppText tone="secondary">{t('auth.signInSubtitle')}</AppText>
      </View>
      <Input
        label={t('auth.holbertonEmail')}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
      />
      <Input
        label={t('auth.password')}
        secureTextEntry
        autoComplete="password"
        value={password}
        onChangeText={setPassword}
        error={errors.password ? t(errors.password) : undefined}
      />
      {errors.form ? (
        <View style={{ gap: spacing.sm }}>
          <AppText variant="caption" tone="danger">
            {t(errors.form)}
          </AppText>
          {failureAction === 'signup' ? (
            <Button label={t('auth.createAccount')} variant="secondary" onPress={() => router.push('/register')} />
          ) : null}
          {failureAction === 'verify' ? (
            <Button
              label={t('auth.verifyEmail')}
              variant="secondary"
              onPress={() => router.push({ pathname: '/verify-email', params: { email } })}
            />
          ) : null}
        </View>
      ) : null}
      <Button label={t('auth.signIn')} loading={loading} onPress={() => void handleSubmit()} />
      <Link href="/forgot-password">
        <AppText tone="secondary">{t('auth.forgotPassword')}</AppText>
      </Link>
      <Link href="/register">
        <AppText>{t('auth.createAccountLink')}</AppText>
      </Link>
    </AuthFormLayout>
  );
}
