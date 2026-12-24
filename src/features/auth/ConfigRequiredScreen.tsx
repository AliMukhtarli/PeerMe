import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/layout/BrandMark';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { getMissingConfigKeys } from '@/config/env';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { maxContentWidth, useTheme } from '@/theme';

export function ConfigRequiredScreen() {
  const { colors, spacing } = useTheme();
  const { isDesktop } = useBreakpoint();
  const missing = getMissingConfigKeys();

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: colors.background,
        padding: spacing.lg,
        gap: spacing.lg,
        width: '100%',
        maxWidth: isDesktop ? 640 : maxContentWidth,
        alignSelf: 'center',
      }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <BrandMark />
        <ThemeToggle />
      </View>
      <Card>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="heading">Backend configuration required</AppText>
          <AppText tone="secondary">
            PeerMe uses real Supabase authentication. Add the missing environment values, restart Expo, and sign in with a
            Holberton student account. Mock authentication is not available.
          </AppText>
          {missing.map((key) => (
            <AppText key={key} variant="caption">
              {key}
            </AppText>
          ))}
        </View>
      </Card>
    </SafeAreaView>
  );
}
