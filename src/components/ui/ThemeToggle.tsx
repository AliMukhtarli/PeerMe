import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';
import { minTouchTarget } from '@/theme/tokens';

export function ThemeToggle() {
  const { colors, scheme, toggleScheme, radius } = useTheme();
  const { t } = useI18n();
  const nextLabel = scheme === 'dark' ? t('theme.toLight') : t('theme.toDark');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={nextLabel}
      onPress={toggleScheme}
      style={{
        width: minTouchTarget,
        height: minTouchTarget,
        borderRadius: radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
      }}>
      <Ionicons name={scheme === 'dark' ? 'sunny-outline' : 'moon-outline'} size={20} color={colors.text} />
    </Pressable>
  );
}
