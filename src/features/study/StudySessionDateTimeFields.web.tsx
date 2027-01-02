import { createElement } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';
import { getTypography, minTouchTarget } from '@/theme/tokens';
import { getBakuTodayDate } from '@/utils/bakuDateTime';

type StudySessionDateTimeFieldsProps = {
  date: string;
  startTime: string;
  onDateChange: (value: string) => void;
  onTimeChange: (value: string) => void;
};

export function StudySessionDateTimeFields({
  date,
  startTime,
  onDateChange,
  onTimeChange,
}: StudySessionDateTimeFieldsProps) {
  const { colors, radius, spacing, scheme } = useTheme();
  const { t, language, locale } = useI18n();
  const typography = getTypography(language);
  const today = getBakuTodayDate();

  const inputStyle = {
    minHeight: minTouchTarget,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'solid' as const,
    borderColor: colors.border,
    backgroundColor: colors.inputBackground,
    color: colors.text,
    paddingLeft: spacing.md,
    paddingRight: spacing.md,
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    colorScheme: scheme,
  };

  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ gap: spacing.xs }}>
        <AppText variant="label" tone="secondary">
          {t('study.dateLabel')}
        </AppText>
        {createElement('input', {
          type: 'date',
          value: date,
          min: today,
          lang: locale,
          'aria-label': t('study.dateLabel'),
          onChange: (event: { target: { value: string } }) => onDateChange(event.target.value),
          style: inputStyle,
        })}
      </View>
      <View style={{ gap: spacing.xs }}>
        <AppText variant="label" tone="secondary">
          {t('study.startTimeLabel')}
        </AppText>
        {createElement('input', {
          type: 'time',
          value: startTime,
          step: 60,
          lang: locale,
          'aria-label': t('study.startTimeLabel'),
          onChange: (event: { target: { value: string } }) => onTimeChange(event.target.value.slice(0, 5)),
          style: inputStyle,
        })}
      </View>
    </View>
  );
}
