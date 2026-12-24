import { Stack } from 'expo-router';

import { AppShell } from '@/components/layout/AppShell';

export default function AppLayout() {
  return (
    <AppShell>
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="profile/edit" />
        <Stack.Screen name="messages/[id]" />
        <Stack.Screen name="study/create" />
        <Stack.Screen name="study/[id]" />
      </Stack>
    </AppShell>
  );
}
