import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { SeatingMap } from '@/components/campus/SeatingMap';
import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/Feedback';
import { PRESENCE_STATUSES, type PresenceStatusId } from '@/config/app';
import { useAuth } from '@/features/auth/AuthProvider';
import { useI18n, type TranslationKey } from '@/i18n';
import { fetchCampusPresence, fetchOwnPresence, saveOwnPresence } from '@/repositories/campusRepository';
import { fetchProfilesByIds } from '@/repositories/profileRepository';
import type { CampusPresence, Profile } from '@/types/database';
import { useTheme } from '@/theme';
import { localizeError } from '@/utils/errors';
import { getProfileDisplayName } from '@/utils/profile';

type DirectoryEntry = {
  presence: CampusPresence;
  profile: Profile | null;
};

const STATUS_KEYS: Record<PresenceStatusId, TranslationKey> = {
  studying: 'campus.statusStudying',
  need_help: 'campus.statusNeedHelp',
  available_for_help: 'campus.statusAvailable',
  open_to_collaborate: 'campus.statusCollaborate',
};

export function CampusHome() {
  const { user } = useAuth();
  const { spacing } = useTheme();
  const { t } = useI18n();
  const [ownPresence, setOwnPresence] = useState<CampusPresence | null>(null);
  const [directory, setDirectory] = useState<DirectoryEntry[]>([]);
  const [status, setStatus] = useState<PresenceStatusId>('studying');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user?.id) {
      return;
    }

    const userId = user.id;

    let mounted = true;

    async function loadCampus() {
      try {
        const [nextOwn, onCampus] = await Promise.all([fetchOwnPresence(userId), fetchCampusPresence()]);
        const profiles = await fetchProfilesByIds(onCampus.map((item) => item.user_id));
        const profileMap = new Map(profiles.map((item) => [item.id, item]));

        if (!mounted) {
          return;
        }

        setOwnPresence(nextOwn);
        setStatus(nextOwn?.availability_status ?? 'studying');
        setDirectory(
          onCampus.map((presence) => ({
            presence,
            profile: profileMap.get(presence.user_id) ?? null,
          })),
        );
        setError(null);
      } catch (loadError) {
        if (mounted) {
          setError(localizeError(loadError, t, 'errors.loadCampus'));
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadCampus();

    return () => {
      mounted = false;
    };
  }, [user?.id, reloadKey, t]);

  async function updatePresence(isOnCampus: boolean) {
    if (!user?.id) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await saveOwnPresence(user.id, {
        isOnCampus,
        availabilityStatus: status,
      });
      setLoading(true);
      setReloadKey((value) => value + 1);
    } catch (saveError) {
      setError(localizeError(saveError, t, 'errors.updateCampus'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen title={t('campus.title')} subtitle={t('campus.subtitle')}>
      {loading ? <LoadingState label={t('campus.loading')} /> : null}
      {error ? (
        <ErrorState
          title={t('campus.unavailable')}
          description={error}
          onRetry={() => {
            setLoading(true);
            setReloadKey((value) => value + 1);
          }}
        />
      ) : null}

      {!loading ? (
        <>
          <Card>
            <View style={{ gap: spacing.sm }}>
              <AppText variant="heading">{t('campus.checkInTitle')}</AppText>
              <AppText tone="secondary">{t('campus.checkInBody')}</AppText>
              <Badge
                label={ownPresence?.is_on_campus ? t('campus.youCheckedIn') : t('campus.youNotCheckedIn')}
                tone={ownPresence?.is_on_campus ? 'success' : 'neutral'}
              />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
                {PRESENCE_STATUSES.map((item) => (
                  <Chip
                    key={item.id}
                    label={t(STATUS_KEYS[item.id])}
                    selected={status === item.id}
                    onPress={() => setStatus(item.id)}
                  />
                ))}
              </View>
              {ownPresence?.is_on_campus ? (
                <Button label={t('campus.checkOut')} variant="secondary" loading={saving} onPress={() => void updatePresence(false)} />
              ) : (
                <Button label={t('campus.checkIn')} loading={saving} onPress={() => void updatePresence(true)} />
              )}
              {ownPresence?.is_on_campus ? (
                <Button
                  label={t('campus.updateAvailability')}
                  variant="ghost"
                  loading={saving}
                  onPress={() => void updatePresence(true)}
                />
              ) : null}
            </View>
          </Card>

          <SeatingMap layout={null} />

          <Card>
            <View style={{ gap: spacing.md }}>
              <AppText variant="heading">{t('campus.onCampusNow')}</AppText>
              {directory.length === 0 ? (
                <EmptyState title={t('campus.noStudentsTitle')} description={t('campus.noStudentsBody')} />
              ) : (
                directory.map(({ presence, profile }) => {
                  const name = getProfileDisplayName(profile, t('app.studentFallback'));
                  const statusKey = STATUS_KEYS[presence.availability_status] ?? 'campus.statusStudying';

                  return (
                    <View key={presence.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                      <Avatar name={name} showPresence present />
                      <View style={{ flex: 1 }}>
                        <AppText variant="bodyMedium">{name}</AppText>
                        <AppText variant="caption" tone="secondary">
                          {t(statusKey)}
                        </AppText>
                      </View>
                    </View>
                  );
                })
              )}
            </View>
          </Card>
        </>
      ) : null}
    </Screen>
  );
}
