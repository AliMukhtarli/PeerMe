import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTheme } from '@/theme';

type BadgeTone = 'primary' | 'accent' | 'neutral' | 'success';

type BadgeProps = {
  label: string;
  tone?: BadgeTone;
};

export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  const { colors, radius, spacing } = useTheme();

  const backgroundColor =
    tone === 'primary'
      ? colors.primaryMuted
      : tone === 'accent'
        ? colors.accentMuted
        : tone === 'success'
          ? colors.surfaceMuted
          : colors.surface;

  const textTone = tone === 'primary' ? 'danger' : tone === 'accent' ? 'primary' : 'secondary';

  return (
    <View
      style={{
        alignSelf: 'flex-start',
        backgroundColor,
        borderRadius: radius.pill,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xxs,
      }}>
      <AppText variant="label" tone={textTone}>
        {label}
      </AppText>
    </View>
  );
}
