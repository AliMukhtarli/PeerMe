import { Pressable } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTheme } from '@/theme';
import { minTouchTarget } from '@/theme/tokens';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
};

export function Chip({ label, selected = false, onPress }: ChipProps) {
  const { colors, radius, spacing } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        minHeight: minTouchTarget - 8,
        borderRadius: radius.pill,
        paddingHorizontal: spacing.md,
        justifyContent: 'center',
        backgroundColor: selected ? colors.primary : colors.surface,
        borderWidth: 1,
        borderColor: selected ? colors.primary : colors.border,
      }}>
      <AppText variant="label" tone={selected ? 'inverse' : 'primary'} style={{ flexShrink: 1 }}>
        {label}
      </AppText>
    </Pressable>
  );
}
