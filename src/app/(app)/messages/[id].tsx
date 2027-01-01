import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/Feedback';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/features/auth/AuthProvider';
import { useI18n } from '@/i18n';
import {
  fetchConversation,
  fetchMessages,
  mergeMessagesById,
  sendMessage,
  subscribeToConversationMessages,
} from '@/repositories/messageRepository';
import { fetchProfilesByIds } from '@/repositories/profileRepository';
import type { Conversation, Message, Profile } from '@/types/database';
import { useTheme } from '@/theme';
import { localizeError } from '@/utils/errors';
import { getProfileDisplayName } from '@/utils/profile';

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { spacing } = useTheme();
  const { t, formatDateTime } = useI18n();
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!id) {
      return;
    }

    let mounted = true;

    async function loadConversation() {
      try {
        const [nextConversation, nextMessages] = await Promise.all([fetchConversation(id), fetchMessages(id)]);
        const senderIds = [...new Set(nextMessages.map((message) => message.sender_id))];
        const senderProfiles = await fetchProfilesByIds(senderIds);

        if (!mounted) {
          return;
        }

        setConversation(nextConversation);
        setMessages(nextMessages);
        setProfiles(Object.fromEntries(senderProfiles.map((profile) => [profile.id, profile])));
        setError(nextConversation ? null : t('errors.conversationUnavailable'));
      } catch (loadError) {
        if (mounted) {
          setError(localizeError(loadError, t, 'errors.loadConversation'));
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadConversation();

    return () => {
      mounted = false;
    };
  }, [id, reloadKey, t]);

  useEffect(() => {
    if (!id || !conversation) {
      return;
    }

    const unsubscribe = subscribeToConversationMessages(id, (message) => {
      setMessages((current) => mergeMessagesById(current, message));

      setProfiles((current) => {
        if (current[message.sender_id]) {
          return current;
        }

        void fetchProfilesByIds([message.sender_id]).then((senderProfiles) => {
          const nextProfile = senderProfiles[0];
          if (!nextProfile) {
            return;
          }

          setProfiles((latest) => (latest[nextProfile.id] ? latest : { ...latest, [nextProfile.id]: nextProfile }));
        });

        return current;
      });
    });

    return unsubscribe;
  }, [conversation, id]);

  async function handleSend() {
    if (!id || !user?.id || !draft.trim()) {
      return;
    }

    setSending(true);
    setError(null);

    try {
      const nextMessage = await sendMessage({
        conversationId: id,
        senderId: user.id,
        body: draft.trim(),
      });
      setMessages((current) => mergeMessagesById(current, nextMessage));
      setDraft('');
    } catch (sendError) {
      setError(localizeError(sendError, t, 'errors.sendMessage'));
    } finally {
      setSending(false);
    }
  }

  const title = conversation?.title?.trim() || t('messages.conversation');

  return (
    <Screen title={title} subtitle={t('messages.conversationSubtitle')}>
      {loading ? <LoadingState label={t('messages.loadingConversation')} /> : null}
      {error ? (
        <ErrorState
          title={t('messages.conversationUnavailable')}
          description={error}
          onRetry={() => {
            setLoading(true);
            setReloadKey((value) => value + 1);
          }}
        />
      ) : null}

      {!loading && conversation ? (
        <>
          {messages.length === 0 ? (
            <Card>
              <EmptyState title={t('messages.noMessagesTitle')} description={t('messages.noMessagesBody')} />
            </Card>
          ) : (
            messages.map((message) => (
              <Card key={message.id}>
                <View style={{ gap: spacing.xxs }}>
                  <AppText variant="label">
                    {getProfileDisplayName(profiles[message.sender_id], t('app.studentFallback'))}
                  </AppText>
                  <AppText>{message.body ?? t('messages.attachment')}</AppText>
                  <AppText variant="caption" tone="secondary">
                    {formatDateTime(message.created_at)}
                  </AppText>
                </View>
              </Card>
            ))
          )}
          <Input label={t('messages.messageLabel')} value={draft} onChangeText={setDraft} multiline />
          <Button label={t('common.send')} loading={sending} disabled={!draft.trim()} onPress={() => void handleSend()} />
        </>
      ) : null}
    </Screen>
  );
}
