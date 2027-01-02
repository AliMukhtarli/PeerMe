import { router, usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState, LoadingState } from '@/components/ui/Feedback';
import { useAuth } from '@/features/auth/AuthProvider';
import { useI18n } from '@/i18n';
import { fetchCampusPresence } from '@/repositories/campusRepository';
import { fetchStudySessions } from '@/repositories/studyRepository';
import type { StudySession } from '@/types/database';
import { rightRailWidth, useTheme } from '@/theme';
import { localizeError } from '@/utils/errors';
import { getProfileDisplayName } from '@/utils/profile';

export function ContextRail() {
  const pathname = usePathname();
  const { profile } = useAuth();
  const { colors, spacing } = useTheme();
  const { t, formatDateTime } = useI18n();
  const isCampus = pathname.startsWith('/campus');
  const isStudy = pathname.startsWith('/study');
  const isMessages = pathname.startsWith('/messages');
  const isProfile = pathname.startsWith('/profile');
  const showProfile = !isCampus && !isStudy;
  const showCampus = !isStudy && !isMessages && !isProfile;
  const showSessions = !isCampus && !isMessages && !isProfile;
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [onCampusCount, setOnCampusCount] = useState(0);
  const [availableCount, setAvailableCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadRail() {
      try {
        const [nextSessions, presence] = await Promise.all([fetchStudySessions(), fetchCampusPresence()]);

        if (!mounted) {
          return;
        }

        setSessions(nextSessions.slice(0, 4));
        setOnCampusCount(presence.length);
        setAvailableCount(presence.filter((item) => item.availability_status === 'available_for_help').length);
        setError(null);
      } catch (loadError) {
        if (mounted) {
          setError(localizeError(loadError, t, 'errors.loadCampusContext'));
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadRail();

    return () => {
      mounted = false;
    };
  }, [pathname, t]);

  return (
    <View
      style={{
        width: rightRailWidth,
        alignSelf: 'stretch',
        borderLeftWidth: 1,
        borderLeftColor: colors.border,
        backgroundColor: colors.background,
        ...(Platform.OS === 'web' ? { minHeight: '100%' } : null),
      }}>
      <View
        style={{
          padding: spacing.lg,
          gap: spacing.md,
          ...(Platform.OS === 'web'
            ? {
                position: 'sticky' as const,
                top: 0,
              }
            : null),
        }}>
      {showProfile ? (
        <Card>
          <View style={{ gap: spacing.xs }}>
            <AppText variant="heading">{t('rail.yourProfile')}</AppText>
            <AppText variant="bodyMedium">{getProfileDisplayName(profile, t('app.studentFallback'))}</AppText>
            <AppText variant="caption" tone="secondary">
              {profile?.bio || t('profile.bioPlaceholder')}
            </AppText>
          </View>
        </Card>
      ) : null}

      {loading && (showCampus || showSessions) ? <LoadingState label={t('rail.loading')} /> : null}
      {error && (showCampus || showSessions) ? (
        <Card>
          <EmptyState title={t('rail.unavailable')} description={error} />
        </Card>
      ) : null}

      {!loading && !error ? (
        <>
          {showCampus ? (
            <Card>
              <View style={{ gap: spacing.sm }}>
                <AppText variant="heading">{t('rail.campusActivity')}</AppText>
                <AppText tone="secondary">{t('rail.studentsCheckedIn', { count: onCampusCount })}</AppText>
                <AppText tone="secondary">{t('rail.availableForHelp', { count: availableCount })}</AppText>
                <Button label={t('common.openCampus')} variant="secondary" onPress={() => router.push('/campus')} />
              </View>
            </Card>
          ) : null}
          {showSessions ? (
            <Card>
              <View style={{ gap: spacing.sm }}>
                <AppText variant="heading">{t('rail.upcomingSessions')}</AppText>
                {sessions.length === 0 ? (
                  <EmptyState title={t('rail.noSessionsTitle')} description={t('rail.noSessionsBody')} />
                ) : (
                  sessions.map((session) => (
                    <View key={session.id} style={{ gap: spacing.xxs }}>
                      <AppText variant="bodyMedium">{session.title}</AppText>
                      <AppText variant="caption" tone="secondary">
                        {formatDateTime(session.starts_at)}
                      </AppText>
                    </View>
                  ))
                )}
                <Button label={t('common.openStudy')} variant="ghost" onPress={() => router.push('/study')} />
              </View>
            </Card>
          ) : null}
        </>
      ) : null}
      </View>
    </View>
  );
}
