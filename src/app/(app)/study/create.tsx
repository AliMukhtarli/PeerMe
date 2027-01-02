import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/features/auth/AuthProvider';
import { StudySessionDateTimeFields } from '@/features/study/StudySessionDateTimeFields';
import { useI18n } from '@/i18n';
import { createStudySession } from '@/repositories/studyRepository';
import { useTheme } from '@/theme';
import { bakuDateTimeToUtcIso, isFutureIsoTimestamp } from '@/utils/bakuDateTime';
import { localizeError } from '@/utils/errors';

export default function CreateStudySessionScreen() {
  const { user } = useAuth();
  const { spacing } = useTheme();
  const { t, formatDateTime } = useI18n();
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const startsAt = useMemo(() => bakuDateTimeToUtcIso(date, startTime), [date, startTime]);
  const startInPast = Boolean(startsAt && !isFutureIsoTimestamp(startsAt));
  const canSave = Boolean(title.trim() && topic.trim() && startsAt && !startInPast);

  async function handleSave() {
    if (!user?.id || !startsAt || startInPast) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const session = await createStudySession({
        hostId: user.id,
        title: title.trim(),
        topic: topic.trim(),
        locationLabel: location.trim() || undefined,
        startsAt,
      });
      router.replace(`/study/${session.id}`);
    } catch (saveError) {
      setError(localizeError(saveError, t, 'errors.createSession'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen title={t('study.createTitle')} subtitle={t('study.createSubtitle')}>
      <View style={{ gap: spacing.md }}>
        <Input label={t('study.titleLabel')} value={title} onChangeText={setTitle} />
        <Input label={t('study.topicLabel')} value={topic} onChangeText={setTopic} />
        <Input
          label={t('study.locationLabel')}
          value={location}
          onChangeText={setLocation}
          placeholder={t('study.locationPlaceholder')}
        />
        <StudySessionDateTimeFields
          date={date}
          startTime={startTime}
          onDateChange={setDate}
          onTimeChange={setStartTime}
        />
        <AppText tone="secondary">{t('study.timezoneHint')}</AppText>
        <AppText tone={startsAt ? 'primary' : 'secondary'}>
          {startsAt
            ? t('study.selectedDateTime', { time: formatDateTime(startsAt) })
            : t('study.dateTimeUnset')}
        </AppText>
        {startInPast ? (
          <AppText variant="caption" tone="danger">
            {t('validation.sessionStartPast')}
          </AppText>
        ) : null}
        {error ? (
          <AppText variant="caption" tone="danger">
            {error}
          </AppText>
        ) : null}
        <Button
          label={t('study.saveSession')}
          loading={loading}
          disabled={!canSave}
          onPress={() => void handleSave()}
        />
      </View>
    </Screen>
  );
}
