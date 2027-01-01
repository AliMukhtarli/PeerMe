import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';

import { MyCampusStatusCard } from '@/components/campus/MyCampusStatusCard';
import { SeatInfoPanel } from '@/components/campus/SeatInfoPanel';
import { SeatingMap, type OccupiedSeatView } from '@/components/campus/SeatingMap';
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
import { CAMPUS_FLOOR_LAYOUT, CAMPUS_SEAT_COUNT, type CampusSeatSlot } from '@/features/campus/campusLayout';
import { resolveCampusSeat } from '@/features/campus/seatIdentity';
import { useI18n, type TranslationKey } from '@/i18n';
import {
  assignOwnSeat,
  clearOwnSeat,
  fetchCampusPresence,
  fetchCampusSeatById,
  fetchCampusSeats,
  fetchOwnPresence,
  saveOwnPresence,
  subscribeCampusPresence,
} from '@/repositories/campusRepository';
import { getOrCreateDirectConversation } from '@/repositories/messageRepository';
import { fetchEducationPrograms, fetchProfilesByIds } from '@/repositories/profileRepository';
import { resolveAvatarUrl } from '@/services/profileService';
import type { CampusPresence, CampusSeat, EducationProgram, Profile } from '@/types/database';
import { useTheme } from '@/theme';
import { localizeError } from '@/utils/errors';
import { getProfileDisplayName } from '@/utils/profile';

type DirectoryEntry = {
  presence: CampusPresence;
  profile: Profile | null;
  avatarUrl: string | null;
};

const STATUS_KEYS: Record<PresenceStatusId, TranslationKey> = {
  studying: 'campus.statusStudying',
  need_help: 'campus.statusNeedHelp',
  available_for_help: 'campus.statusAvailable',
};

function toVisibleStatus(status: CampusPresence['availability_status'] | undefined): PresenceStatusId {
  if (status === 'need_help' || status === 'available_for_help') {
    return status;
  }

  return 'studying';
}

export function CampusHome() {
  const { user } = useAuth();
  const { spacing } = useTheme();
  const { t } = useI18n();
  const [ownPresence, setOwnPresence] = useState<CampusPresence | null>(null);
  const [directory, setDirectory] = useState<DirectoryEntry[]>([]);
  const [seats, setSeats] = useState<CampusSeat[]>([]);
  const [programs, setPrograms] = useState<EducationProgram[]>([]);
  const [status, setStatus] = useState<PresenceStatusId>('studying');
  const [selectedSeat, setSelectedSeat] = useState<CampusSeatSlot | null>(null);
  const [ownSeatRecord, setOwnSeatRecord] = useState<CampusSeat | null>(null);
  const [focusSeatLabel, setFocusSeatLabel] = useState<string | null>(null);
  const [focusNonce, setFocusNonce] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [seatSaving, setSeatSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [seatError, setSeatError] = useState<string | null>(null);
  const [dmLoadingUserId, setDmLoadingUserId] = useState<string | null>(null);
  const [dmError, setDmError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user?.id) {
      return;
    }

    const userId = user.id;
    let mounted = true;

    async function loadCampus() {
      try {
        const [nextOwn, onCampus, nextSeats, nextPrograms] = await Promise.all([
          fetchOwnPresence(userId),
          fetchCampusPresence(),
          fetchCampusSeats(),
          fetchEducationPrograms(),
        ]);
        const profiles = await fetchProfilesByIds(onCampus.map((item) => item.user_id));
        const profileMap = new Map(profiles.map((item) => [item.id, item]));
        const avatarEntries = await Promise.all(
          profiles.map(async (profile) => [profile.id, await resolveAvatarUrl(profile)] as const),
        );
        const avatarMap = new Map(avatarEntries);

        if (!mounted) {
          return;
        }

        const matchedOwnSeat = nextOwn?.seat_id ? nextSeats.find((seat) => seat.id === nextOwn.seat_id) ?? null : null;
        const resolvedOwnSeat =
          nextOwn?.seat_id && !matchedOwnSeat ? await fetchCampusSeatById(nextOwn.seat_id) : matchedOwnSeat;

        setOwnPresence(nextOwn);
        setOwnSeatRecord(resolvedOwnSeat);
        setStatus(toVisibleStatus(nextOwn?.availability_status));
        setSeats(nextSeats);
        setPrograms(nextPrograms);
        setDirectory(
          onCampus.map((presence) => ({
            presence,
            profile: profileMap.get(presence.user_id) ?? null,
            avatarUrl: avatarMap.get(presence.user_id) ?? null,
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

    const unsubscribe = subscribeCampusPresence(() => {
      setReloadKey((value) => value + 1);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [user?.id, reloadKey, t]);

  const seatsByLabel = useMemo(() => new Map(seats.map((seat) => [seat.label, seat])), [seats]);
  const seatsById = useMemo(() => new Map(seats.map((seat) => [seat.id, seat])), [seats]);
  const assignmentReady = seats.length === CAMPUS_SEAT_COUNT;
  const programMap = useMemo(() => new Map(programs.map((program) => [program.id, program.name])), [programs]);

  const occupiedByLabel = useMemo(() => {
    const next: Record<string, OccupiedSeatView> = {};

    for (const entry of directory) {
      if (!entry.presence.seat_id) {
        continue;
      }

      const seat = seatsById.get(entry.presence.seat_id);
      if (!seat) {
        continue;
      }

      next[seat.label] = {
        label: seat.label,
        name: getProfileDisplayName(entry.profile, t('app.studentFallback')),
        avatarUrl: entry.avatarUrl,
      };
    }

    return next;
  }, [directory, seatsById, t]);

  const selectedOccupant = selectedSeat
    ? directory.find((entry) => {
        const seat = entry.presence.seat_id ? seatsById.get(entry.presence.seat_id) : null;
        return seat?.label === selectedSeat.label;
      }) ?? null
    : null;

  const selectedDbSeat = selectedSeat ? seatsByLabel.get(selectedSeat.label) ?? null : null;
  const isOwnSeat = Boolean(selectedOccupant && user?.id && selectedOccupant.presence.user_id === user.id);
  const checkedIn = Boolean(ownPresence?.is_on_campus);
  const canAssign = Boolean(assignmentReady && checkedIn && selectedDbSeat && !selectedOccupant);
  const ownSeat = resolveCampusSeat(ownSeatRecord);
  const ownSeatLabel = ownSeat?.label ?? null;
  const seatLookupFailed = Boolean(checkedIn && ownPresence?.seat_id && !ownSeat);

  function focusSeat(label: string) {
    const layoutSeat = CAMPUS_FLOOR_LAYOUT.seats.find((seat) => seat.label === label) ?? null;
    if (layoutSeat) {
      setSelectedSeat(layoutSeat);
    }
    setFocusSeatLabel(label);
    setFocusNonce((value) => value + 1);
  }

  function selectAvailableSeat() {
    const availableSeat = CAMPUS_FLOOR_LAYOUT.seats.find((seat) => seatsByLabel.has(seat.label) && !occupiedByLabel[seat.label]);
    if (availableSeat) {
      focusSeat(availableSeat.label);
    }
  }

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

  async function sitAtSelectedSeat() {
    if (!user?.id || !selectedDbSeat) {
      return;
    }

    setSeatSaving(true);
    setSeatError(null);

    try {
      await assignOwnSeat(user.id, selectedDbSeat.id);
      setReloadKey((value) => value + 1);
    } catch (saveError) {
      setSeatError(localizeError(saveError, t, 'errors.assignSeat'));
    } finally {
      setSeatSaving(false);
    }
  }

  async function leaveSelectedSeat() {
    if (!user?.id) {
      return;
    }

    setSeatSaving(true);
    setSeatError(null);

    try {
      await clearOwnSeat(user.id);
      setReloadKey((value) => value + 1);
    } catch (saveError) {
      setSeatError(localizeError(saveError, t, 'errors.assignSeat'));
    } finally {
      setSeatSaving(false);
    }
  }

  async function startDirectMessage(peerUserId: string) {
    if (!user?.id || peerUserId === user.id) {
      return;
    }

    setDmLoadingUserId(peerUserId);
    setDmError(null);

    try {
      const conversation = await getOrCreateDirectConversation(user.id, peerUserId);
      router.push(`/messages/${conversation.id}`);
    } catch (messageError) {
      setDmError(localizeError(messageError, t, 'errors.startConversation'));
    } finally {
      setDmLoadingUserId(null);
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

          <MyCampusStatusCard
            checkedIn={checkedIn}
            ownSeat={checkedIn ? ownSeat : null}
            seatLookupFailed={seatLookupFailed}
            assignmentReady={assignmentReady}
            saving={saving}
            seatSaving={seatSaving}
            onCheckIn={() => void updatePresence(true)}
            onFindSeat={() => {
              if (ownSeatLabel) {
                focusSeat(ownSeatLabel);
              }
            }}
            onSelectAvailableSeat={selectAvailableSeat}
            onLeaveSeat={() => void leaveSelectedSeat()}
          />

          <SeatingMap
            occupiedByLabel={occupiedByLabel}
            selectedLabel={selectedSeat?.label ?? null}
            ownSeatLabel={checkedIn ? ownSeatLabel : null}
            focusSeatLabel={focusSeatLabel}
            focusNonce={focusNonce}
            onSelectSeat={setSelectedSeat}
          />

          {seatError ? <AppText tone="danger">{seatError}</AppText> : null}

          <SeatInfoPanel
            seatLabel={selectedSeat?.label ?? null}
            tableLabel={
              selectedSeat
                ? selectedSeat.side === 'left'
                  ? t('campus.leftTable', { number: selectedSeat.tableNumber })
                  : t('campus.rightTable', { number: selectedSeat.tableNumber })
                : null
            }
            occupant={
              selectedOccupant
                ? {
                    name: getProfileDisplayName(selectedOccupant.profile, t('app.studentFallback')),
                    avatarUrl: selectedOccupant.avatarUrl,
                    programName: selectedOccupant.profile
                      ? programMap.get(selectedOccupant.profile.education_program_id) ?? null
                      : null,
                  }
                : null
            }
            isOwnSeat={isOwnSeat}
            canAssign={canAssign}
            assignmentReady={assignmentReady}
            checkedIn={checkedIn}
            saving={seatSaving}
            onSit={() => void sitAtSelectedSeat()}
            onLeave={() => void leaveSelectedSeat()}
          />

          <Card>
            <View style={{ gap: spacing.md }}>
              <AppText variant="heading">{t('campus.onCampusNow')}</AppText>
              {dmError ? <AppText tone="danger">{dmError}</AppText> : null}
              {directory.length === 0 ? (
                <EmptyState title={t('campus.noStudentsTitle')} description={t('campus.noStudentsBody')} />
              ) : (
                directory.map(({ presence, profile, avatarUrl }) => {
                  const name = getProfileDisplayName(profile, t('app.studentFallback'));
                  const statusKey = STATUS_KEYS[toVisibleStatus(presence.availability_status)];
                  const seat = presence.seat_id ? seatsById.get(presence.seat_id) : null;
                  const isSelf = presence.user_id === user?.id;
                  const openingConversation = dmLoadingUserId === presence.user_id;

                  return (
                    <View key={presence.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                      <Avatar uri={avatarUrl} name={name} showPresence present />
                      <View style={{ flex: 1 }}>
                        <AppText variant="bodyMedium">{name}</AppText>
                        <AppText variant="caption" tone="secondary">
                          {seat ? t('campus.directorySeat', { status: t(statusKey), seat: seat.label }) : t(statusKey)}
                        </AppText>
                      </View>
                      {isSelf ? null : (
                        <Button
                          label={openingConversation ? t('campus.startingConversation') : t('campus.messageStudent')}
                          variant="secondary"
                          loading={openingConversation}
                          disabled={Boolean(dmLoadingUserId) && !openingConversation}
                          onPress={() => void startDirectMessage(presence.user_id)}
                        />
                      )}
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
