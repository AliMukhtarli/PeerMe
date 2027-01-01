import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';
import { getTypography, minTouchTarget } from '@/theme/tokens';

type InputProps = TextInputProps & {
  label: string;
  error?: string;
};

export function Input({ label, error, style, multiline, ...props }: InputProps) {
  const { colors, radius, spacing } = useTheme();
  const { language } = useI18n();
  const typography = getTypography(language);

  return (
    <View style={{ gap: spacing.xs }}>
      <AppText variant="label" tone="secondary">
        {label}
      </AppText>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textSecondary}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={[
          styles.input,
          {
            minHeight: multiline ? 96 : minTouchTarget,
            borderRadius: radius.md,
            borderColor: error ? colors.danger : colors.border,
            backgroundColor: colors.inputBackground,
            color: colors.text,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            fontFamily: typography.body.fontFamily,
            fontSize: typography.body.fontSize,
            lineHeight: typography.body.lineHeight,
          },
          style,
        ]}
        {...props}
      />
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
  },
});
