import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Chip } from '@/components/ui/Chip';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';
import { minTouchTarget } from '@/theme/tokens';
import { parseBakuTime } from '@/utils/bakuDateTime';

type StudySessionTimePickerProps = {
  startTime: string;
  onTimeChange: (value: string) => void;
};

const HOURS = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'));
const MINUTES = Array.from({ length: 60 }, (_, minute) => String(minute).padStart(2, '0'));

export function StudySessionTimePicker({ startTime, onTimeChange }: StudySessionTimePickerProps) {
  const { colors, radius, spacing } = useTheme();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const parsed = parseBakuTime(startTime);
  const selectedHour = parsed ? String(parsed.hour).padStart(2, '0') : null;
  const selectedMinute = parsed ? String(parsed.minute).padStart(2, '0') : null;

  const fieldStyle = useMemo(
    () => ({
      minHeight: minTouchTarget,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.inputBackground,
      paddingHorizontal: spacing.md,
      justifyContent: 'center' as const,
    }),
    [colors.border, colors.inputBackground, radius.md, spacing.md],
  );

  function selectHour(hour: string) {
    onTimeChange(`${hour}:${selectedMinute ?? '00'}`);
  }

  function selectMinute(minute: string) {
    onTimeChange(`${selectedHour ?? '00'}:${minute}`);
  }

  return (
    <View style={{ gap: spacing.xs }}>
      <AppText variant="label" tone="secondary">
        {t('study.startTimeLabel')}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('study.startTimeLabel')}
        onPress={() => setOpen((current) => !current)}
        style={fieldStyle}>
        <AppText tone={startTime ? 'primary' : 'secondary'}>{startTime || t('study.selectTime')}</AppText>
      </Pressable>
      {open ? (
        <View style={{ gap: spacing.sm }}>
          <AppText variant="caption" tone="secondary">
            {t('study.hourLabel')}
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
            {HOURS.map((hour) => (
              <Chip key={hour} label={hour} selected={selectedHour === hour} onPress={() => selectHour(hour)} />
            ))}
          </View>
          <AppText variant="caption" tone="secondary">
            {t('study.minuteLabel')}
          </AppText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: spacing.xs, paddingVertical: spacing.xxs }}>
            {MINUTES.map((minute) => (
              <Chip
                key={minute}
                label={minute}
                selected={selectedMinute === minute}
                onPress={() => selectMinute(minute)}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}
