import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/Feedback';
import { useAuth } from '@/features/auth/AuthProvider';
import { useI18n, type TranslationKey } from '@/i18n';
import { fetchProfile } from '@/repositories/profileRepository';
import {
  deleteStudySession,
  fetchStudySession,
  fetchStudySessionMemberIds,
  joinStudySession,
  leaveStudySession,
} from '@/repositories/studyRepository';
import type { Profile, StudySession } from '@/types/database';
import { useTheme } from '@/theme';
import { localizeError } from '@/utils/errors';
import { getProfileDisplayName } from '@/utils/profile';

const STATUS_KEYS: Record<string, TranslationKey> = {
  scheduled: 'study.statusScheduled',
  active: 'study.statusActive',
  completed: 'study.statusCompleted',
  cancelled: 'study.statusCancelled',
};

export default function StudySessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { spacing } = useTheme();
  const { t, formatDateTime } = useI18n();
  const [session, setSession] = useState<StudySession | null>(null);
  const [host, setHost] = useState<Profile | null>(null);
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [confirmingLeave, setConfirmingLeave] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!id) {
      return;
    }

    let mounted = true;

    async function loadSession() {
      try {
        const nextSession = await fetchStudySession(id);

        if (!mounted) {
          return;
        }

        setSession(nextSession);

        if (!nextSession) {
          setError(t('errors.sessionMissing'));
          return;
        }

        const [nextHost, nextMembers] = await Promise.all([
          fetchProfile(nextSession.host_id),
          fetchStudySessionMemberIds(nextSession.id),
        ]);

        if (!mounted) {
          return;
        }

        setHost(nextHost);
        setMemberIds(nextMembers);
        setError(null);
      } catch (loadError) {
        if (mounted) {
          setError(localizeError(loadError, t, 'errors.loadSession'));
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadSession();

    return () => {
      mounted = false;
    };
  }, [id, reloadKey, t]);

  async function handleJoin() {
    if (!id || !user?.id) {
      return;
    }

    setJoining(true);
    setError(null);
    setSuccess(null);

    try {
      await joinStudySession(id, user.id);
      setLoading(true);
      setReloadKey((value) => value + 1);
    } catch (joinError) {
      setError(localizeError(joinError, t, 'errors.joinSession'));
    } finally {
      setJoining(false);
    }
  }

  async function handleLeave() {
    if (!id || !user?.id || session?.host_id === user.id) {
      return;
    }

    setLeaving(true);
    setError(null);
    setSuccess(null);

    try {
      await leaveStudySession(id);
      setSuccess(t('study.left'));
      setConfirmingLeave(false);
      setLoading(true);
      setReloadKey((value) => value + 1);
    } catch (leaveError) {
      setError(localizeError(leaveError, t, 'errors.leaveSession'));
      setConfirmingLeave(false);
    } finally {
      setLeaving(false);
    }
  }

  async function handleDelete() {
    if (!id || !user?.id || session?.host_id !== user.id) {
      return;
    }

    setDeleting(true);
    setError(null);
    setSuccess(null);

    try {
      await deleteStudySession(id);
      setSuccess(t('study.deleted'));
      router.replace('/study');
    } catch (deleteError) {
      setError(localizeError(deleteError, t, 'errors.deleteSession'));
      setConfirmingDelete(false);
    } finally {
      setDeleting(false);
    }
  }

  const alreadyJoined = Boolean(user?.id && memberIds.includes(user.id));
  const isHost = Boolean(user?.id && session?.host_id === user.id);
  const canJoin = Boolean(
    session && !alreadyJoined && (session.status === 'scheduled' || session.status === 'active'),
  );
  const canLeave = Boolean(alreadyJoined && !isHost);
  const statusKey = session ? STATUS_KEYS[session.status] : undefined;

  return (
    <Screen title={session?.title ?? t('study.sessionFallback')} subtitle={t('study.sessionSubtitle')}>
      {loading ? <LoadingState label={t('study.loadingSession')} /> : null}
      {error && !session ? (
        <ErrorState
          title={t('study.sessionUnavailable')}
          description={error}
          onRetry={() => {
            setLoading(true);
            setReloadKey((value) => value + 1);
          }}
        />
      ) : null}

      {!loading && session ? (
        <Card>
          <View style={{ gap: spacing.sm }}>
            <Badge label={statusKey ? t(statusKey) : session.status} tone="primary" />
            <AppText variant="heading">{session.topic}</AppText>
            <AppText tone="secondary">
              {t('study.hostedBy', {
                name: getProfileDisplayName(host, t('app.studentFallback')),
                time: formatDateTime(session.starts_at),
              })}
            </AppText>
            <AppText variant="caption" tone="secondary">
              {session.location_label || t('study.locationUnset')} · {formatDateTime(session.starts_at)}
            </AppText>
            {memberIds.length === 0 ? (
              <EmptyState title={t('study.noMembersTitle')} description={t('study.noMembersBody')} />
            ) : (
              <AppText tone="secondary">
                {t(memberIds.length === 1 ? 'study.membersJoined' : 'study.membersJoinedPlural', {
                  count: memberIds.length,
                })}
              </AppText>
            )}
            {alreadyJoined ? (
              <Badge label={t('study.youJoined')} tone="success" />
            ) : canJoin ? (
              <Button label={t('study.join')} loading={joining} onPress={() => void handleJoin()} />
            ) : null}
            {canLeave ? (
              confirmingLeave ? (
                <View style={{ gap: spacing.sm }}>
                  <AppText tone="secondary">{t('study.leaveConfirmBody')}</AppText>
                  <Button
                    label={t('study.confirmLeave')}
                    variant="secondary"
                    loading={leaving}
                    onPress={() => void handleLeave()}
                  />
                  <Button
                    label={t('study.cancelLeave')}
                    variant="ghost"
                    disabled={leaving}
                    onPress={() => setConfirmingLeave(false)}
                  />
                </View>
              ) : (
                <Button
                  label={t('study.leave')}
                  variant="secondary"
                  onPress={() => {
                    setError(null);
                    setSuccess(null);
                    setConfirmingLeave(true);
                  }}
                />
              )
            ) : null}
            {error ? (
              <AppText variant="caption" tone="danger">
                {error}
              </AppText>
            ) : null}
            {success ? <AppText tone="success">{success}</AppText> : null}
            {isHost ? (
              confirmingDelete ? (
                <View style={{ gap: spacing.sm }}>
                  <AppText tone="secondary">{t('study.deleteConfirmBody')}</AppText>
                  <Button
                    label={t('study.confirmDelete')}
                    variant="danger"
                    loading={deleting}
                    onPress={() => void handleDelete()}
                  />
                  <Button
                    label={t('study.cancelDelete')}
                    variant="secondary"
                    disabled={deleting}
                    onPress={() => setConfirmingDelete(false)}
                  />
                </View>
              ) : (
                <Button
                  label={t('study.delete')}
                  variant="danger"
                  onPress={() => {
                    setError(null);
                    setConfirmingDelete(true);
                  }}
                />
              )
            ) : null}
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}
