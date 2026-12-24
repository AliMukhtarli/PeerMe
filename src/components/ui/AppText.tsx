import { Text, type TextProps, type TextStyle } from 'react-native';

import { useTheme } from '@/theme';
import { typography } from '@/theme/tokens';

type TextVariant = keyof typeof typography;
type TextTone = 'primary' | 'secondary' | 'inverse' | 'accent' | 'danger' | 'success';

type AppTextProps = TextProps & {
  variant?: TextVariant;
  tone?: TextTone;
  align?: TextStyle['textAlign'];
};

export function AppText({
  variant = 'body',
  tone = 'primary',
  align,
  style,
  ...props
}: AppTextProps) {
  const { colors } = useTheme();

  const color =
    tone === 'secondary'
      ? colors.textSecondary
      : tone === 'inverse'
        ? colors.textInverse
        : tone === 'accent'
          ? colors.accent
          : tone === 'danger'
            ? colors.danger
            : tone === 'success'
              ? colors.success
              : colors.text;

  return (
    <Text
      {...props}
      style={[typography[variant], { color, textAlign: align }, style]}
    />
  );
}
