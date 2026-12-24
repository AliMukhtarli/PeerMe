import { View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/Feedback';
import { AppText } from '@/components/ui/AppText';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

export type SeatDefinition = {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type SeatingLayout = {
  id: string;
  name: string;
  width: number;
  height: number;
  seats: SeatDefinition[];
};

type SeatingMapProps = {
  layout: SeatingLayout | null;
  occupiedSeatIds?: string[];
};

export function SeatingMap({ layout, occupiedSeatIds = [] }: SeatingMapProps) {
  const { colors, radius, spacing } = useTheme();
  const { t } = useI18n();

  if (!layout) {
    return (
      <Card>
        <EmptyState title={t('campus.seatingMissingTitle')} description={t('campus.seatingMissingBody')} />
      </Card>
    );
  }

  return (
    <Card>
      <AppText variant="heading">{layout.name}</AppText>
      <View
        style={{
          marginTop: spacing.md,
          width: '100%',
          aspectRatio: layout.width / layout.height,
          backgroundColor: colors.surface,
          borderRadius: radius.md,
          overflow: 'hidden',
        }}>
        {layout.seats.map((seat) => {
          const occupied = occupiedSeatIds.includes(seat.id);

          return (
            <View
              key={seat.id}
              style={{
                position: 'absolute',
                left: `${(seat.x / layout.width) * 100}%`,
                top: `${(seat.y / layout.height) * 100}%`,
                width: `${(seat.width / layout.width) * 100}%`,
                height: `${(seat.height / layout.height) * 100}%`,
                borderRadius: radius.sm,
                backgroundColor: occupied ? colors.primaryMuted : colors.backgroundElevated,
                borderWidth: 1,
                borderColor: occupied ? colors.primary : colors.border,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <AppText variant="caption">{seat.label}</AppText>
            </View>
          );
        })}
      </View>
    </Card>
  );
}
