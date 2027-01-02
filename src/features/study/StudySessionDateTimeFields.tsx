import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useMemo, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';
import { minTouchTarget } from '@/theme/tokens';
import {
  STUDY_SESSION_TIME_ZONE,
  bakuInstantFromWallClock,
  bakuWallClockFromPickerDate,
  getBakuDateTimeParts,
  getBakuTodayDate,
  pickerDateFromBakuWallClock,
} from '@/utils/bakuDateTime';

type StudySessionDateTimeFieldsProps = {
  date: string;
  startTime: string;
  onDateChange: (value: string) => void;
  onTimeChange: (value: string) => void;
};

function pickerLocale(locale: string): string {
  return locale.replace('-', '_');
}

export function StudySessionDateTimeFields({
  date,
  startTime,
  onDateChange,
  onTimeChange,
}: StudySessionDateTimeFieldsProps) {
  const { colors, radius, spacing, scheme } = useTheme();
  const { t, locale } = useI18n();
  const [openPicker, setOpenPicker] = useState<'date' | 'time' | null>(null);
  const today = getBakuTodayDate();
  const fallbackTime = startTime || '12:00';
  const fallbackDate = date || today;

  const pickerValue = useMemo(() => {
    if (Platform.OS === 'ios') {
      return bakuInstantFromWallClock(fallbackDate, fallbackTime) ?? new Date();
    }

    return pickerDateFromBakuWallClock(fallbackDate, fallbackTime);
  }, [fallbackDate, fallbackTime]);

  const minimumDate = useMemo(() => {
    if (Platform.OS === 'ios') {
      return bakuInstantFromWallClock(today, '00:00') ?? new Date();
    }

    return pickerDateFromBakuWallClock(today, '00:00');
  }, [today]);

  function applyPickedValue(mode: 'date' | 'time', selected: Date) {
    const parts =
      Platform.OS === 'ios' ? getBakuDateTimeParts(selected) : bakuWallClockFromPickerDate(selected);

    if (!parts) {
      return;
    }

    if (mode === 'date') {
      onDateChange(parts.date);
    } else {
      onTimeChange(parts.time);
    }
  }

  const fieldStyle = {
    minHeight: minTouchTarget,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBackground,
    paddingHorizontal: spacing.md,
    justifyContent: 'center' as const,
  };

  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ gap: spacing.xs }}>
        <AppText variant="label" tone="secondary">
          {t('study.dateLabel')}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('study.dateLabel')}
          onPress={() => setOpenPicker((current) => (current === 'date' ? null : 'date'))}
          style={fieldStyle}>
          <AppText tone={date ? 'primary' : 'secondary'}>{date || t('study.selectDate')}</AppText>
        </Pressable>
        {openPicker === 'date' ? (
          <DateTimePicker
            value={pickerValue}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            presentation={Platform.OS === 'android' ? 'dialog' : 'inline'}
            minimumDate={minimumDate}
            locale={pickerLocale(locale)}
            timeZoneName={STUDY_SESSION_TIME_ZONE}
            themeVariant={scheme}
            accentColor={colors.primary}
            onValueChange={(_event, selected) => {
              applyPickedValue('date', selected);
              if (Platform.OS === 'android') {
                setOpenPicker(null);
              }
            }}
            onDismiss={() => setOpenPicker(null)}
          />
        ) : null}
      </View>

      <View style={{ gap: spacing.xs }}>
        <AppText variant="label" tone="secondary">
          {t('study.startTimeLabel')}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('study.startTimeLabel')}
          onPress={() => setOpenPicker((current) => (current === 'time' ? null : 'time'))}
          style={fieldStyle}>
          <AppText tone={startTime ? 'primary' : 'secondary'}>
            {startTime || t('study.selectTime')}
          </AppText>
        </Pressable>
        {openPicker === 'time' ? (
          <DateTimePicker
            value={pickerValue}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            presentation={Platform.OS === 'android' ? 'dialog' : 'inline'}
            is24Hour
            locale={pickerLocale(locale)}
            timeZoneName={STUDY_SESSION_TIME_ZONE}
            themeVariant={scheme}
            accentColor={colors.primary}
            onValueChange={(_event, selected) => {
              applyPickedValue('time', selected);
              if (Platform.OS === 'android') {
                setOpenPicker(null);
              }
            }}
            onDismiss={() => setOpenPicker(null)}
          />
        ) : null}
      </View>
    </View>
  );
}
