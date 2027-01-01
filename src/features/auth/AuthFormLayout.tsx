import { type PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/layout/BrandMark';
import { LanguageSelector } from '@/components/ui/LanguageSelector';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { maxContentWidth, useTheme } from '@/theme';

export function AuthFormLayout({ children }: PropsWithChildren) {
  const { colors, spacing } = useTheme();
  const { isDesktop } = useBreakpoint();
  const isWeb = Platform.OS === 'web';
  const formWidth = isDesktop ? 480 : maxContentWidth;

  const content = (
    <View
      style={{
        padding: spacing.lg,
        gap: spacing.lg,
        paddingBottom: spacing.xxxl,
        width: '100%',
        maxWidth: formWidth,
        alignSelf: 'center',
      }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <BrandMark />
        </View>
        <ThemeToggle />
      </View>
      <LanguageSelector />
      {children}
    </View>
  );

  return (
    <SafeAreaView
      style={{
        flex: isWeb ? undefined : 1,
        minHeight: isWeb ? '100vh' : undefined,
        width: '100%',
        backgroundColor: colors.background,
      }}>
      <KeyboardAvoidingView style={{ flex: isWeb ? undefined : 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {isWeb ? (
          content
        ) : (
          <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
            {content}
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
