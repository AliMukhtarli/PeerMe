import { DMSans_400Regular, DMSans_500Medium, DMSans_600SemiBold } from '@expo-google-fonts/dm-sans';
import {
  NotoSans_400Regular,
  NotoSans_500Medium,
  NotoSans_600SemiBold,
  NotoSans_700Bold,
} from '@expo-google-fonts/noto-sans';
import { Outfit_600SemiBold, Outfit_700Bold } from '@expo-google-fonts/outfit';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';

import { AuthProvider, isEmailVerified, isProfileReady, useAuth } from '@/features/auth/AuthProvider';
import { I18nProvider } from '@/i18n';
import { brand } from '@/theme/tokens';
import { ThemeProvider, useTheme } from '@/theme';
import '@/global.css';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { colors, scheme } = useTheme();
  const { isConfigured, isLoading, session, user, profile, profileError, isPasswordRecovery } = useAuth();
  const signedIn = Boolean(session);
  const verified = isEmailVerified(user);
  const profileReady = isProfileReady(profile);
  const recovering = isPasswordRecovery;
  const authSettled = !isLoading;

  useEffect(() => {
    if (!isLoading) {
      void SplashScreen.hideAsync();
    }
  }, [isLoading]);

  const navigationTheme = scheme === 'dark' ? DarkTheme : DefaultTheme;

  return (
    <NavigationThemeProvider
      value={{
        ...navigationTheme,
        colors: {
          ...navigationTheme.colors,
          background: colors.background,
          card: colors.backgroundElevated,
          text: colors.text,
          border: colors.border,
          primary: colors.primary,
        },
      }}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="reset-password" />
        <Stack.Protected
          guard={authSettled && (!isConfigured || !signedIn || !verified) && !recovering}
          redirectTo="index">
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected
          guard={authSettled && isConfigured && signedIn && verified && !profileReady && !profileError && !recovering}
          redirectTo="index">
          <Stack.Screen name="complete-profile" />
        </Stack.Protected>
        <Stack.Protected
          guard={authSettled && isConfigured && signedIn && verified && profileReady && !recovering}
          redirectTo="index">
          <Stack.Screen name="(app)" />
        </Stack.Protected>
      </Stack>
    </NavigationThemeProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Outfit_600SemiBold,
    Outfit_700Bold,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    NotoSans_400Regular,
    NotoSans_500Medium,
    NotoSans_600SemiBold,
    NotoSans_700Bold,
  });

  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: brand.deepDark }} />;
  }

  return (
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
