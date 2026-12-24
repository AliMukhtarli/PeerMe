import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

type AvatarProps = {
  uri?: string | null;
  name: string;
  size?: number;
  showPresence?: boolean;
  present?: boolean;
};

function initialsFromName(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function Avatar({ uri, name, size = 48, showPresence = false, present = false }: AvatarProps) {
  const { colors } = useTheme();
  const { t } = useI18n();

  return (
    <View style={{ width: size, height: size }}>
      {uri ? (
        <Image
          source={{ uri }}
          accessibilityLabel={t('profile.photoAccessibility', { name })}
          style={[styles.image, { width: size, height: size, borderRadius: size / 2, borderColor: colors.border }]}
        />
      ) : (
        <View
          style={[
            styles.fallback,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: colors.primaryMuted,
              borderColor: colors.border,
            },
          ]}>
          <AppText variant="label">{initialsFromName(name) || 'P'}</AppText>
        </View>
      )}
      {showPresence ? (
        <View
          style={[
            styles.presence,
            {
              backgroundColor: present ? colors.success : colors.tabInactive,
              borderColor: colors.background,
            },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    borderWidth: 1,
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  presence: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
});
