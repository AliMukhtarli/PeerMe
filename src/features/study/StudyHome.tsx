import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/Feedback';
import { useI18n } from '@/i18n';
import { fetchProfilesByIds } from '@/repositories/profileRepository';
import { fetchStudySessions } from '@/repositories/studyRepository';
import type { Profile, StudySession } from '@/types/database';
import { useTheme } from '@/theme';
import { localizeError } from '@/utils/errors';
import { getProfileDisplayName } from '@/utils/profile';

export function StudyHome() {
  const { spacing } = useTheme();
  const { t, formatDateTime } = useI18n();
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [hosts, setHosts] = useState<Record<string, Profile>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let mounted = true;

    async function loadSessions() {
      try {
        const nextSessions = await fetchStudySessions();
        const hostProfiles = await fetchProfilesByIds([...new Set(nextSessions.map((session) => session.host_id))]);

        if (mounted) {
          setSessions(nextSessions);
          setHosts(Object.fromEntries(hostProfiles.map((profile) => [profile.id, profile])));
          setError(null);
        }
      } catch (loadError) {
        if (mounted) {
          setError(localizeError(loadError, t, 'errors.loadSessions'));
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadSessions();

    return () => {
      mounted = false;
    };
  }, [reloadKey, t]);

  return (
    <Screen title={t('study.title')} subtitle={t('study.subtitle')}>
      <Button label={t('study.create')} onPress={() => router.push('/study/create')} />
      {loading ? <LoadingState label={t('study.loading')} /> : null}
      {error ? (
        <ErrorState
          title={t('study.unavailable')}
          description={error}
          onRetry={() => {
            setLoading(true);
            setReloadKey((value) => value + 1);
          }}
        />
      ) : null}

      {!loading && !error && sessions.length === 0 ? (
        <Card>
          <EmptyState title={t('study.emptyTitle')} description={t('study.emptyBody')} />
        </Card>
      ) : null}

      {!loading && !error
        ? sessions.map((session) => (
            <Card key={session.id}>
              <View style={{ gap: spacing.xs }}>
                <AppText variant="heading">{session.title}</AppText>
                <AppText tone="secondary">{session.topic}</AppText>
                <AppText variant="caption" tone="secondary">
                  {t('study.hostedBy', {
                    name: getProfileDisplayName(hosts[session.host_id], t('app.studentFallback')),
                    time: formatDateTime(session.starts_at),
                  })}
                </AppText>
                <Button label={t('study.openSession')} variant="secondary" onPress={() => router.push(`/study/${session.id}`)} />
              </View>
            </Card>
          ))
        : null}
    </Screen>
  );
}
