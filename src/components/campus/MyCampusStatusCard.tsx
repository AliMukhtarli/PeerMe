import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { ResolvedCampusSeat } from '@/features/campus/seatIdentity';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

type MyCampusStatusCardProps = {
  checkedIn: boolean;
  ownSeat: ResolvedCampusSeat | null;
  seatLookupFailed: boolean;
  assignmentReady: boolean;
  saving: boolean;
  seatSaving: boolean;
  onCheckIn: () => void;
  onFindSeat: () => void;
  onSelectAvailableSeat: () => void;
  onLeaveSeat: () => void;
};

export function MyCampusStatusCard({
  checkedIn,
  ownSeat,
  seatLookupFailed,
  assignmentReady,
  saving,
  seatSaving,
  onCheckIn,
  onFindSeat,
  onSelectAvailableSeat,
  onLeaveSeat,
}: MyCampusStatusCardProps) {
  const { spacing } = useTheme();
  const { t } = useI18n();

  const tableLabel =
    ownSeat?.side && ownSeat.tableNumber
      ? ownSeat.side === 'left'
        ? t('campus.leftTable', { number: ownSeat.tableNumber })
        : t('campus.rightTable', { number: ownSeat.tableNumber })
      : null;
  const seatNumber = ownSeat?.seatNumber != null ? String(ownSeat.seatNumber).padStart(2, '0') : ownSeat?.label;

  return (
    <Card>
      <View style={{ gap: spacing.sm }}>
        <AppText variant="heading">{t('campus.myStatusTitle')}</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
          <Badge
            label={checkedIn ? t('campus.onCampus') : t('campus.notOnCampus')}
            tone={checkedIn ? 'success' : 'neutral'}
          />
          {checkedIn ? (
            <Badge
              label={ownSeat ? t('campus.seated') : t('campus.noSeatSelected')}
              tone={ownSeat ? 'accent' : 'neutral'}
            />
          ) : null}
        </View>

        {!checkedIn ? (
          <>
            <AppText tone="secondary">{t('campus.myStatusCheckedOutBody')}</AppText>
            <Button label={t('campus.checkIn')} loading={saving} onPress={onCheckIn} />
          </>
        ) : null}

        {checkedIn && ownSeat ? (
          <>
            <AppText variant="bodyMedium">
              {tableLabel && seatNumber
                ? t('campus.mySeat', { table: tableLabel, seat: seatNumber })
                : t('campus.mySeatLabel', { label: ownSeat.label })}
            </AppText>
            <Button label={t('campus.findMySeat')} variant="secondary" onPress={onFindSeat} />
            <Button label={t('campus.leaveSeat')} variant="ghost" loading={seatSaving} onPress={onLeaveSeat} />
          </>
        ) : null}

        {checkedIn && !ownSeat ? (
          <>
            <AppText tone="secondary">
              {seatLookupFailed ? t('campus.seatRecordMissing') : t('campus.myStatusNoSeatBody')}
            </AppText>
            {!assignmentReady ? <AppText tone="secondary">{t('campus.seatRecordsMissing')}</AppText> : null}
            {assignmentReady ? (
              <Button label={t('campus.selectAvailableSeat')} onPress={onSelectAvailableSeat} />
            ) : null}
          </>
        ) : null}
      </View>
    </Card>
  );
}
