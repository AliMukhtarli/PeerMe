import { type PropsWithChildren, type ReactNode } from 'react';
import { Platform, ScrollView, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { maxContentWidth, useTheme } from '@/theme';

type ScreenProps = PropsWithChildren<{
  title?: string;
  subtitle?: string;
  scroll?: boolean;
  headerRight?: ReactNode;
  contentStyle?: ViewStyle;
}>;

export function Screen({
  title,
  subtitle,
  scroll = true,
  headerRight,
  contentStyle,
  children,
}: ScreenProps) {
  const { colors, spacing } = useTheme();
  const { isDesktop, isMobile, showSidebar } = useBreakpoint();
  const isWeb = Platform.OS === 'web';
  const usePageScroll = isWeb;
  const contentMaxWidth = isDesktop || showSidebar ? undefined : maxContentWidth;

  const header =
    title || headerRight ? (
      <View
        style={{
          paddingHorizontal: isDesktop ? spacing.xl : spacing.lg,
          paddingTop: spacing.sm,
          paddingBottom: spacing.md,
          flexDirection: 'row',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: spacing.md,
        }}>
        <View style={{ flex: 1, gap: spacing.xxs }}>
          {title ? <AppText variant="title">{title}</AppText> : null}
          {subtitle ? (
            <AppText variant="caption" tone="secondary">
              {subtitle}
            </AppText>
          ) : null}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
          {headerRight}
          {showSidebar ? null : <ThemeToggle />}
        </View>
      </View>
    ) : null;

  const contentPadding = {
    paddingHorizontal: isDesktop ? spacing.xl : spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  };

  const body =
    scroll && !usePageScroll ? (
      <ScrollView
        contentContainerStyle={[contentPadding, contentStyle]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    ) : (
      <View
        style={[
          usePageScroll ? contentPadding : { flex: 1, paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl, gap: spacing.md },
          contentStyle,
        ]}>
        {children}
      </View>
    );

  return (
    <SafeAreaView
      style={{
        flex: usePageScroll ? undefined : 1,
        minHeight: usePageScroll ? '100vh' : undefined,
        backgroundColor: colors.background,
        width: '100%',
      }}
      edges={isMobile ? ['top', 'left', 'right'] : ['top']}>
      <View
        style={{
          flex: usePageScroll ? undefined : 1,
          width: '100%',
          maxWidth: contentMaxWidth,
          alignSelf: isDesktop || showSidebar ? 'stretch' : 'center',
        }}>
        {header}
        {body}
      </View>
    </SafeAreaView>
  );
}
