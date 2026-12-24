import { Link, router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AuthFormLayout } from '@/features/auth/AuthFormLayout';
import { signInWithEmail } from '@/services/authService';
import { useTheme } from '@/theme';
import { getLoginFailure, type LoginFailureAction } from '@/utils/authErrors';
import { validateEmail, validatePassword } from '@/utils/validation';

export default function LoginScreen() {
  const { spacing } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [failureAction, setFailureAction] = useState<LoginFailureAction | undefined>();
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    const nextErrors = {
      email: validateEmail(email),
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
      setErrors({ form: failure.message });
      setFailureAction(failure.action);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthFormLayout>
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title">Sign in</AppText>
        <AppText tone="secondary">Holberton students only. Use your campus email to enter PeerMe.</AppText>
      </View>
      <Input
        label="Holberton email"
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
      />
      <Input
        label="Password"
        secureTextEntry
        autoComplete="password"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
      />
      {errors.form ? (
        <View style={{ gap: spacing.sm }}>
          <AppText variant="caption" tone="danger">
            {errors.form}
          </AppText>
          {failureAction === 'signup' ? (
            <Button label="Create an account" variant="secondary" onPress={() => router.push('/register')} />
          ) : null}
          {failureAction === 'verify' ? (
            <Button
              label="Verify email"
              variant="secondary"
              onPress={() => router.push({ pathname: '/verify-email', params: { email } })}
            />
          ) : null}
        </View>
      ) : null}
      <Button label="Sign in" loading={loading} onPress={() => void handleSubmit()} />
      <Link href="/forgot-password">
        <AppText tone="secondary">Forgot password?</AppText>
      </Link>
      <Link href="/register">
        <AppText>Create a student account</AppText>
      </Link>
    </AuthFormLayout>
  );
}
