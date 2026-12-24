import { Pressable, View, type PressableProps, type ViewProps } from 'react-native';

import { useTheme } from '@/theme';

type CardProps = ViewProps & {
  padded?: boolean;
};

export function Card({ padded = true, style, ...props }: CardProps) {
  const { colors, radius, spacing, elevation } = useTheme();

  return (
    <View
      {...props}
      style={[
        {
          backgroundColor: colors.backgroundElevated,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: radius.lg,
          padding: padded ? spacing.md : 0,
          ...elevation.card,
        },
        style,
      ]}
    />
  );
}

type PressableCardProps = PressableProps & {
  padded?: boolean;
};

export function PressableCard({ padded = true, style, ...props }: PressableCardProps) {
  const { colors, radius, spacing, elevation } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      style={(state) => [
        {
          backgroundColor: colors.backgroundElevated,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: radius.lg,
          padding: padded ? spacing.md : 0,
          opacity: state.pressed ? 0.88 : 1,
          ...elevation.card,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
    />
  );
}
