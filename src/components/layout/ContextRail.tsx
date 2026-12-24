import { router, usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState, LoadingState } from '@/components/ui/Feedback';
import { useAuth } from '@/features/auth/AuthProvider';
import { fetchCampusPresence } from '@/repositories/campusRepository';
import { fetchStudySessions } from '@/repositories/studyRepository';
import type { StudySession } from '@/types/database';
import { rightRailWidth, useTheme } from '@/theme';
import { getErrorMessage } from '@/utils/errors';
import { getProfileDisplayName } from '@/utils/profile';

export function ContextRail() {
  const pathname = usePathname();
  const { profile } = useAuth();
  const { colors, spacing } = useTheme();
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
          setError(getErrorMessage(loadError, 'Unable to load campus context.'));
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
  }, [pathname]);

  return (
    <View
      style={{
        width: rightRailWidth,
        padding: spacing.lg,
        borderLeftWidth: 1,
        borderLeftColor: colors.border,
        backgroundColor: colors.background,
        gap: spacing.md,
        ...(Platform.OS === 'web'
          ? {
              position: 'sticky' as const,
              top: 0,
              alignSelf: 'flex-start',
              minHeight: '100vh',
            }
          : null),
      }}>
      {showProfile ? (
        <Card>
          <View style={{ gap: spacing.xs }}>
            <AppText variant="heading">Your profile</AppText>
            <AppText variant="bodyMedium">{getProfileDisplayName(profile)}</AppText>
            <AppText variant="caption" tone="secondary">
              {profile?.bio || 'Add a short bio so peers know how you like to learn.'}
            </AppText>
          </View>
        </Card>
      ) : null}

      {loading && (showCampus || showSessions) ? <LoadingState label="Loading campus context" /> : null}
      {error && (showCampus || showSessions) ? (
        <Card>
          <EmptyState title="Campus context unavailable" description={error} />
        </Card>
      ) : null}

      {!loading && !error ? (
        <>
          {showCampus ? (
            <Card>
              <View style={{ gap: spacing.sm }}>
                <AppText variant="heading">Campus activity</AppText>
                <AppText tone="secondary">{onCampusCount} students checked in</AppText>
                <AppText tone="secondary">{availableCount} available for help</AppText>
                <Button label="Open campus" variant="secondary" onPress={() => router.push('/campus')} />
              </View>
            </Card>
          ) : null}
          {showSessions ? (
            <Card>
              <View style={{ gap: spacing.sm }}>
                <AppText variant="heading">Upcoming sessions</AppText>
                {sessions.length === 0 ? (
                  <EmptyState
                    title="No upcoming sessions"
                    description="Student-created study sessions will appear here when they are scheduled."
                  />
                ) : (
                  sessions.map((session) => (
                    <View key={session.id} style={{ gap: spacing.xxs }}>
                      <AppText variant="bodyMedium">{session.title}</AppText>
                      <AppText variant="caption" tone="secondary">
                        {new Date(session.starts_at).toLocaleString()}
                      </AppText>
                    </View>
                  ))
                )}
                <Button label="Open study" variant="ghost" onPress={() => router.push('/study')} />
              </View>
            </Card>
          ) : null}
        </>
      ) : null}
    </View>
  );
}
