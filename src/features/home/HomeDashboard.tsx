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
import { APP_NAME } from '@/config/app';
import { useAuth } from '@/features/auth/AuthProvider';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { fetchCampusPresence, fetchOwnPresence } from '@/repositories/campusRepository';
import { fetchConversations } from '@/repositories/messageRepository';
import { fetchProfilesByIds } from '@/repositories/profileRepository';
import { fetchStudySessions } from '@/repositories/studyRepository';
import type { CampusPresence, Conversation, Profile, StudySession } from '@/types/database';
import { useTheme } from '@/theme';
import { getErrorMessage } from '@/utils/errors';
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
  const firstName = profile?.first_name ?? 'there';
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
          setError(getErrorMessage(loadError, 'Unable to load your campus dashboard.'));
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
  }, [user?.id, reloadKey]);

  const availableForHelp = data?.onCampus.filter((item) => item.availability_status === 'available_for_help').length ?? 0;

  return (
    <Screen title={`Welcome, ${firstName}`} subtitle={`${APP_NAME} campus dashboard`}>
      {loading ? <LoadingState label="Loading campus activity" /> : null}
      {error ? (
        <ErrorState
          title="Dashboard unavailable"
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
              <AppText variant="heading">Your campus status</AppText>
              <Badge
                label={data.ownPresence?.is_on_campus ? 'Checked in on campus' : 'Not checked in'}
                tone={data.ownPresence?.is_on_campus ? 'success' : 'neutral'}
              />
              <AppText tone="secondary">
                {data.ownPresence?.is_on_campus
                  ? 'Peers can see that you are on campus. Update your availability from the Campus tab.'
                  : 'Check in from Campus when you arrive. PeerMe does not invent indoor GPS positions.'}
              </AppText>
              <Button label="Open campus" onPress={() => router.push('/campus')} />
            </View>
          </Card>

          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Card style={{ flex: 1 }}>
              <AppText variant="caption" tone="secondary">
                On campus
              </AppText>
              <AppText variant="display">{data.onCampus.length}</AppText>
            </Card>
            <Card style={{ flex: 1 }}>
              <AppText variant="caption" tone="secondary">
                Available for help
              </AppText>
              <AppText variant="display">{availableForHelp}</AppText>
            </Card>
          </View>

          <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: spacing.md, alignItems: 'stretch' }}>
            <Card style={{ flex: 1 }}>
              <View style={{ gap: spacing.md }}>
                <AppText variant="heading">Peers ready to help</AppText>
                {data.helpers.length === 0 ? (
                  <EmptyState
                    title="No helpers checked in"
                    description="When classmates mark themselves available for help and check in on campus, they will appear here."
                  />
                ) : (
                  data.helpers.map((peer) => (
                    <View key={peer.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                      <Avatar name={getProfileDisplayName(peer)} />
                      <View style={{ flex: 1 }}>
                        <AppText variant="bodyMedium">{getProfileDisplayName(peer)}</AppText>
                        <AppText variant="caption" tone="secondary">
                          Available for help
                        </AppText>
                      </View>
                    </View>
                  ))
                )}
              </View>
            </Card>

            <Card style={{ flex: 1 }}>
              <View style={{ gap: spacing.md }}>
                <AppText variant="heading">Upcoming study sessions</AppText>
                {data.sessions.length === 0 ? (
                  <EmptyState
                    title="No study sessions yet"
                    description="Create a session when you want peers to join you for a topic, project, or exam review."
                  />
                ) : (
                  data.sessions.map((session) => (
                    <View key={session.id} style={{ gap: spacing.xxs }}>
                      <AppText variant="bodyMedium">{session.title}</AppText>
                      <AppText variant="caption" tone="secondary">
                        {session.topic} · {new Date(session.starts_at).toLocaleString()}
                      </AppText>
                    </View>
                  ))
                )}
                <Button label="Open study" variant="secondary" onPress={() => router.push('/study')} />
              </View>
            </Card>
          </View>

          <Card>
            <View style={{ gap: spacing.sm }}>
              <AppText variant="heading">Messages</AppText>
              {data.conversations.length === 0 ? (
                <EmptyState
                  title="No conversations yet"
                  description="Direct and group chats will show up here after you start talking with classmates."
                />
              ) : (
                <AppText tone="secondary">
                  You have {data.conversations.length} conversation{data.conversations.length === 1 ? '' : 's'}.
                </AppText>
              )}
              <Button label="Open messages" variant="ghost" onPress={() => router.push('/messages')} />
            </View>
          </Card>
        </>
      ) : null}
    </Screen>
  );
}
