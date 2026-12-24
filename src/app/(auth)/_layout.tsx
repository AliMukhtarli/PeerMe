import { Stack } from 'expo-router';

import { ConfigRequiredScreen } from '@/features/auth/ConfigRequiredScreen';
import { useAuth } from '@/features/auth/AuthProvider';

export default function AuthLayout() {
  const { isConfigured } = useAuth();

  if (!isConfigured) {
    return <ConfigRequiredScreen />;
  }

  return <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />;
}
