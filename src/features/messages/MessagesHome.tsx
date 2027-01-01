import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Card, PressableCard } from '@/components/ui/Card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/Feedback';
import { useI18n } from '@/i18n';
import { fetchConversations, subscribeToConversationInbox } from '@/repositories/messageRepository';
import type { Conversation } from '@/types/database';
import { useTheme } from '@/theme';
import { localizeError } from '@/utils/errors';

export function MessagesHome() {
  const { spacing } = useTheme();
  const { t, formatDateTime } = useI18n();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let mounted = true;

    async function loadConversations() {
      try {
        const nextConversations = await fetchConversations();
        if (mounted) {
          setConversations(nextConversations);
          setError(null);
        }
      } catch (loadError) {
        if (mounted) {
          setError(localizeError(loadError, t, 'errors.loadConversations'));
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadConversations();

    return () => {
      mounted = false;
    };
  }, [reloadKey, t]);

  useEffect(() => {
    const unsubscribe = subscribeToConversationInbox(() => {
      setReloadKey((value) => value + 1);
    });

    return unsubscribe;
  }, []);

  return (
    <Screen title={t('messages.title')} subtitle={t('messages.subtitle')}>
      {loading ? <LoadingState label={t('messages.loading')} /> : null}
      {error ? (
        <ErrorState
          title={t('messages.unavailable')}
          description={error}
          onRetry={() => {
            setLoading(true);
            setReloadKey((value) => value + 1);
          }}
        />
      ) : null}

      {!loading && !error && conversations.length === 0 ? (
        <Card>
          <EmptyState title={t('messages.emptyTitle')} description={t('messages.emptyBody')} />
        </Card>
      ) : null}

      {!loading && !error
        ? conversations.map((conversation) => {
            const title =
              conversation.title?.trim() ||
              (conversation.type === 'group' ? t('messages.groupConversation') : t('messages.directConversation'));

            return (
              <PressableCard key={conversation.id} onPress={() => router.push(`/messages/${conversation.id}`)}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                  <Avatar name={title} />
                  <View style={{ flex: 1, gap: spacing.xxs }}>
                    <AppText variant="bodyMedium">{title}</AppText>
                    <AppText variant="caption" tone="secondary">
                      {conversation.type === 'group' ? t('messages.groupChat') : t('messages.directChat')} ·{' '}
                      {t('messages.updated', { time: formatDateTime(conversation.updated_at) })}
                    </AppText>
                  </View>
                </View>
              </PressableCard>
            );
          })
        : null}
    </Screen>
  );
}
