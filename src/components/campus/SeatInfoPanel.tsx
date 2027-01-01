import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

export type SeatPanelOccupant = {
  name: string;
  avatarUrl: string | null;
  programName: string | null;
};

type SeatInfoPanelProps = {
  seatLabel: string | null;
  tableLabel: string | null;
  occupant: SeatPanelOccupant | null;
  isOwnSeat: boolean;
  canAssign: boolean;
  assignmentReady: boolean;
  checkedIn: boolean;
  saving: boolean;
  onSit: () => void;
  onLeave: () => void;
};

export function SeatInfoPanel({
  seatLabel,
  tableLabel,
  occupant,
  isOwnSeat,
  canAssign,
  assignmentReady,
  checkedIn,
  saving,
  onSit,
  onLeave,
}: SeatInfoPanelProps) {
  const { spacing } = useTheme();
  const { t } = useI18n();

  if (!seatLabel) {
    return (
      <Card>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="heading">{t('campus.seatPanelTitle')}</AppText>
          <AppText tone="secondary">{t('campus.seatPanelHint')}</AppText>
        </View>
      </Card>
    );
  }

  return (
    <Card>
      <View style={{ gap: spacing.sm }}>
        <AppText variant="heading">{t('campus.seatPanelTitle')}</AppText>
        <AppText variant="bodyMedium">
          {tableLabel ? `${tableLabel} · ${seatLabel}` : seatLabel}
        </AppText>

        {occupant ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Avatar uri={occupant.avatarUrl} name={occupant.name} size={56} />
            <View style={{ flex: 1, gap: 2 }}>
              <AppText variant="bodyMedium">{occupant.name}</AppText>
              <AppText variant="caption" tone="secondary">
                {t('campus.cohortUnavailable')}
              </AppText>
              {occupant.programName ? (
                <AppText variant="caption" tone="secondary">
                  {t('campus.programLabel', { name: occupant.programName })}
                </AppText>
              ) : null}
            </View>
          </View>
        ) : (
          <AppText tone="secondary">{t('campus.seatAvailableBody')}</AppText>
        )}

        {!assignmentReady ? <AppText tone="secondary">{t('campus.seatRecordsMissing')}</AppText> : null}
        {assignmentReady && !checkedIn ? <AppText tone="secondary">{t('campus.checkInToSit')}</AppText> : null}

        {occupant && isOwnSeat ? (
          <Button label={t('campus.leaveSeat')} variant="secondary" loading={saving} onPress={onLeave} />
        ) : null}

        {!occupant && canAssign ? (
          <Button label={t('campus.sitHere')} loading={saving} onPress={onSit} />
        ) : null}
      </View>
    </Card>
  );
}
