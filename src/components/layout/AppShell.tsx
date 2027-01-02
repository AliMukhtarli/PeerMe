import { type PropsWithChildren } from 'react';
import { Platform, View } from 'react-native';

import { ContextRail } from '@/components/layout/ContextRail';
import { DesktopSidebar } from '@/components/layout/DesktopSidebar';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useTheme } from '@/theme';

export function AppShell({ children }: PropsWithChildren) {
  const { colors } = useTheme();
  const { showSidebar, showRightRail } = useBreakpoint();
  const isWeb = Platform.OS === 'web';

  return (
    <View
      style={{
        flex: isWeb ? undefined : 1,
        minHeight: isWeb ? '100vh' : undefined,
        width: '100%',
        flexDirection: showSidebar ? 'row' : 'column',
        alignItems: 'stretch',
        backgroundColor: colors.background,
      }}>
      {showSidebar ? <DesktopSidebar /> : null}
      <View style={{ flex: 1, minWidth: 0, alignSelf: 'stretch' }}>{children}</View>
      {showRightRail ? <ContextRail /> : null}
    </View>
  );
}
