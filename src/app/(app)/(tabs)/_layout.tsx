import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

export default function TabsLayout() {
  const { colors, typography } = useTheme();
  const { showSidebar } = useBreakpoint();
  const { t } = useI18n();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarStyle: showSidebar
          ? { display: 'none' }
          : {
              backgroundColor: colors.tabBar,
              borderTopColor: colors.border,
              height: 68,
              paddingTop: 8,
            },
        tabBarLabelStyle: {
          fontFamily: typography.label.fontFamily,
          fontSize: 11,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('nav.home'),
          tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" color={String(color)} size={size} />,
        }}
      />
      <Tabs.Screen
        name="campus"
        options={{
          title: t('nav.campus'),
          tabBarIcon: ({ color, size }) => <Ionicons name="business-outline" color={String(color)} size={size} />,
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: t('nav.messages'),
          tabBarIcon: ({ color, size }) => <Ionicons name="chatbubble-ellipses-outline" color={String(color)} size={size} />,
        }}
      />
      <Tabs.Screen
        name="study"
        options={{
          title: t('nav.study'),
          tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" color={String(color)} size={size} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('nav.profile'),
          tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" color={String(color)} size={size} />,
        }}
      />
    </Tabs>
  );
}
