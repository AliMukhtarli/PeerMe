import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import { Platform, Pressable, View } from 'react-native';

import { BrandMark } from '@/components/layout/BrandMark';
import { AppText } from '@/components/ui/AppText';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { sidebarWidth, useTheme } from '@/theme';

const NAV_ITEMS = [
  { href: '/' as const, label: 'Home', icon: 'home-outline' as const, match: (path: string) => path === '/' },
  {
    href: '/campus' as const,
    label: 'Campus',
    icon: 'business-outline' as const,
    match: (path: string) => path.startsWith('/campus'),
  },
  {
    href: '/messages' as const,
    label: 'Messages',
    icon: 'chatbubble-ellipses-outline' as const,
    match: (path: string) => path.startsWith('/messages'),
  },
  {
    href: '/study' as const,
    label: 'Study',
    icon: 'people-outline' as const,
    match: (path: string) => path.startsWith('/study'),
  },
  {
    href: '/profile' as const,
    label: 'Profile',
    icon: 'person-outline' as const,
    match: (path: string) => path.startsWith('/profile'),
  },
];

export function DesktopSidebar() {
  const pathname = usePathname();
  const { colors, radius, spacing } = useTheme();

  return (
    <View
      style={{
        width: sidebarWidth,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.lg,
        borderRightWidth: 1,
        borderRightColor: colors.border,
        backgroundColor: colors.backgroundElevated,
        gap: spacing.lg,
        ...(Platform.OS === 'web'
          ? {
              position: 'sticky' as const,
              top: 0,
              alignSelf: 'flex-start',
              minHeight: '100vh',
            }
          : { alignSelf: 'stretch' }),
      }}>
      <BrandMark compact />
      <View style={{ gap: spacing.xs }}>
        {NAV_ITEMS.map((item) => {
          const active = item.match(pathname);

          return (
            <Pressable
              key={item.href}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => router.push(item.href)}
              style={{
                minHeight: 48,
                borderRadius: radius.md,
                paddingHorizontal: spacing.sm,
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.sm,
                backgroundColor: active ? colors.primaryMuted : 'transparent',
              }}>
              <Ionicons name={item.icon} size={20} color={active ? colors.primary : colors.textSecondary} />
              <AppText
                variant="bodyMedium"
                tone={active ? 'primary' : 'secondary'}
                style={active ? { color: colors.primary } : undefined}>
                {item.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <View style={{ marginTop: 'auto', gap: spacing.sm }}>
        <AppText variant="caption" tone="secondary">
          Appearance
        </AppText>
        <ThemeToggle />
      </View>
    </View>
  );
}
