import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/Feedback';
import { useAuth } from '@/features/auth/AuthProvider';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useI18n } from '@/i18n';
import { fetchCampusPresence, fetchOwnPresence } from '@/repositories/campusRepository';
import { fetchConversations } from '@/repositories/messageRepository';
import { fetchProfilesByIds } from '@/repositories/profileRepository';
import { fetchStudySessions } from '@/repositories/studyRepository';
import type { CampusPresence, Conversation, Profile, StudySession } from '@/types/database';
import { useTheme } from '@/theme';
import { localizeError } from '@/utils/errors';
import { getProfileDisplayName } from '@/utils/profile';

type HomeData = {
  ownPresence: CampusPresence | null;
  onCampus: CampusPresence[];
  helpers: Profile[];
  sessions: StudySession[];
  conversations: Conversation[];
};

async function fetchHomeData(userId: string): Promise<HomeData> {
  const [ownPresence, onCampus, sessions, conversations] = await Promise.all([
    fetchOwnPresence(userId),
    fetchCampusPresence(),
    fetchStudySessions(),
    fetchConversations(),
  ]);
  const helperIds = onCampus
    .filter((presence) => presence.availability_status === 'available_for_help' && presence.user_id !== userId)
    .map((presence) => presence.user_id);

  return {
    ownPresence,
    onCampus,
    helpers: await fetchProfilesByIds(helperIds),
    sessions: sessions.slice(0, 3),
    conversations,
  };
}

export function HomeDashboard() {
  const { profile, user } = useAuth();
  const { spacing } = useTheme();
  const { isDesktop } = useBreakpoint();
  const { t, formatDateTime } = useI18n();
  const studentFallback = t('app.studentFallback');
  const firstName = profile?.first_name ?? t('home.welcomeFallback');
  const [data, setData] = useState<HomeData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user?.id) {
      return;
    }

    const userId = user.id;

    let mounted = true;

    async function loadHome() {
      setLoading(true);
      try {
        const nextData = await fetchHomeData(userId);
        if (mounted) {
          setData(nextData);
          setError(null);
        }
      } catch (loadError) {
        if (mounted) {
          setError(localizeError(loadError, t, 'errors.loadDashboard'));
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadHome();

    return () => {
      mounted = false;
    };
  }, [user?.id, reloadKey, t]);

  const availableForHelp = data?.onCampus.filter((item) => item.availability_status === 'available_for_help').length ?? 0;

  return (
    <Screen title={t('home.welcome', { name: firstName })} subtitle={t('home.subtitle')}>
      {loading ? <LoadingState label={t('home.loading')} /> : null}
      {error ? (
        <ErrorState
          title={t('home.unavailable')}
          description={error}
          onRetry={() => {
            setLoading(true);
            setReloadKey((value) => value + 1);
          }}
        />
      ) : null}

      {!loading && !error && data ? (
        <>
          <Card>
            <View style={{ gap: spacing.sm }}>
              <AppText variant="heading">{t('home.statusTitle')}</AppText>
              <Badge
                label={data.ownPresence?.is_on_campus ? t('home.checkedIn') : t('home.notCheckedIn')}
                tone={data.ownPresence?.is_on_campus ? 'success' : 'neutral'}
              />
              <AppText tone="secondary">
                {data.ownPresence?.is_on_campus ? t('home.checkedInBody') : t('home.notCheckedInBody')}
              </AppText>
              <Button label={t('common.openCampus')} onPress={() => router.push('/campus')} />
            </View>
          </Card>

          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Card style={{ flex: 1 }}>
              <AppText variant="caption" tone="secondary">
                {t('home.onCampus')}
              </AppText>
              <AppText variant="display">{data.onCampus.length}</AppText>
            </Card>
            <Card style={{ flex: 1 }}>
              <AppText variant="caption" tone="secondary">
                {t('home.availableForHelp')}
              </AppText>
              <AppText variant="display">{availableForHelp}</AppText>
            </Card>
          </View>

          <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: spacing.md, alignItems: 'stretch' }}>
            <Card style={{ flex: 1 }}>
              <View style={{ gap: spacing.md }}>
                <AppText variant="heading">{t('home.helpersTitle')}</AppText>
                {data.helpers.length === 0 ? (
                  <EmptyState title={t('home.noHelpersTitle')} description={t('home.noHelpersBody')} />
                ) : (
                  data.helpers.map((peer) => (
                    <View key={peer.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                      <Avatar name={getProfileDisplayName(peer, studentFallback)} />
                      <View style={{ flex: 1 }}>
                        <AppText variant="bodyMedium">{getProfileDisplayName(peer, studentFallback)}</AppText>
                        <AppText variant="caption" tone="secondary">
                          {t('home.availableForHelp')}
                        </AppText>
                      </View>
                    </View>
                  ))
                )}
              </View>
            </Card>

            <Card style={{ flex: 1 }}>
              <View style={{ gap: spacing.md }}>
                <AppText variant="heading">{t('home.sessionsTitle')}</AppText>
                {data.sessions.length === 0 ? (
                  <EmptyState title={t('home.noSessionsTitle')} description={t('home.noSessionsBody')} />
                ) : (
                  data.sessions.map((session) => (
                    <View key={session.id} style={{ gap: spacing.xxs }}>
                      <AppText variant="bodyMedium">{session.title}</AppText>
                      <AppText variant="caption" tone="secondary">
                        {session.topic} · {formatDateTime(session.starts_at)}
                      </AppText>
                    </View>
                  ))
                )}
                <Button label={t('common.openStudy')} variant="secondary" onPress={() => router.push('/study')} />
              </View>
            </Card>
          </View>

          <Card>
            <View style={{ gap: spacing.sm }}>
              <AppText variant="heading">{t('home.messagesTitle')}</AppText>
              {data.conversations.length === 0 ? (
                <EmptyState title={t('home.noConversationsTitle')} description={t('home.noConversationsBody')} />
              ) : (
                <AppText tone="secondary">
                  {t(data.conversations.length === 1 ? 'home.conversationCount' : 'home.conversationCountPlural', {
                    count: data.conversations.length,
                  })}
                </AppText>
              )}
              <Button label={t('common.openMessages')} variant="ghost" onPress={() => router.push('/messages')} />
            </View>
          </Card>
        </>
      ) : null}
    </Screen>
  );
}
