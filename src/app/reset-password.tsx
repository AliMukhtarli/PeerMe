import { Link, router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/Feedback';
import { AuthFormLayout } from '@/features/auth/AuthFormLayout';
import { useAuth } from '@/features/auth/AuthProvider';
import { useI18n, type TranslationKey } from '@/i18n';
import { signOut, updatePassword } from '@/services/authService';
import { useTheme } from '@/theme';
import { getPasswordUpdateFailure, getRecoveryLinkFailure } from '@/utils/authErrors';
import { validatePassword, validatePasswordConfirmation } from '@/utils/validation';

export default function ResetPasswordScreen() {
  const { spacing } = useTheme();
  const { t } = useI18n();
  const { isLoading, session, isPasswordRecovery, recoveryError, completePasswordRecovery } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errors, setErrors] = useState<{ password?: TranslationKey; confirmation?: TranslationKey; form?: TranslationKey }>(
    {},
  );
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const canReset = Boolean(session) && isPasswordRecovery && !recoveryError && !success;

  async function handleSubmit() {
    const nextErrors = {
      password: validatePassword(password),
      confirmation: validatePasswordConfirmation(password, confirmation),
    };
    setErrors(nextErrors);

    if (nextErrors.password || nextErrors.confirmation) {
      return;
    }

    setLoading(true);
    try {
      await updatePassword(password);
      await completePasswordRecovery();
      setSuccess(true);
      try {
        await signOut();
      } catch {
        // The password is already updated; the student can still return to sign-in.
      }
    } catch (error) {
      setErrors({ form: getPasswordUpdateFailure(error) });
    } finally {
      setLoading(false);
    }
  }

  if (isLoading) {
    return (
      <AuthFormLayout>
        <LoadingState label={t('auth.checkingSession')} />
      </AuthFormLayout>
    );
  }

  if (success) {
    return (
      <AuthFormLayout>
        <View style={{ gap: spacing.xs }}>
          <AppText variant="title">{t('auth.resetCompleteTitle')}</AppText>
          <AppText tone="success">{t('auth.resetCompleteBody')}</AppText>
        </View>
        <Button label={t('auth.backToSignIn')} onPress={() => router.replace('/login')} />
      </AuthFormLayout>
    );
  }

  if (!canReset) {
    const messageKey = recoveryError
      ? getRecoveryLinkFailure(recoveryError)
      : session
        ? 'errors.recoverySessionRequired'
        : 'errors.recoveryInvalid';

    return (
      <AuthFormLayout>
        <View style={{ gap: spacing.xs }}>
          <AppText variant="title">{t('auth.resetPasswordTitle')}</AppText>
          <AppText tone="danger">{t(messageKey)}</AppText>
        </View>
        <Button label={t('auth.requestNewResetLink')} onPress={() => router.replace('/forgot-password')} />
        <Link href="/login">
          <AppText>{t('auth.backToSignIn')}</AppText>
        </Link>
      </AuthFormLayout>
    );
  }

  return (
    <AuthFormLayout>
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('auth.resetPasswordTitle')}</AppText>
        <AppText tone="secondary">{t('auth.resetPasswordSubtitle')}</AppText>
      </View>
      <Input
        label={t('auth.newPassword')}
        secureTextEntry
        autoComplete="new-password"
        value={password}
        onChangeText={setPassword}
        error={errors.password ? t(errors.password) : undefined}
      />
      <Input
        label={t('auth.confirmPassword')}
        secureTextEntry
        autoComplete="new-password"
        value={confirmation}
        onChangeText={setConfirmation}
        error={errors.confirmation ? t(errors.confirmation) : undefined}
      />
      {errors.form ? (
        <AppText variant="caption" tone="danger">
          {t(errors.form)}
        </AppText>
      ) : null}
      <Button label={t('auth.updatePassword')} loading={loading} onPress={() => void handleSubmit()} />
      <Link href="/login">
        <AppText>{t('auth.backToSignIn')}</AppText>
      </Link>
    </AuthFormLayout>
  );
}
