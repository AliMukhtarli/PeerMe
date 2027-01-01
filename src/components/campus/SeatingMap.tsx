import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, View, type ScrollViewInstance } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { CAMPUS_FLOOR_LAYOUT, type CampusSeatSlot } from '@/features/campus/campusLayout';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';
import { brand } from '@/theme/tokens';

export type OccupiedSeatView = {
  label: string;
  name: string;
  avatarUrl: string | null;
};

type SeatingMapProps = {
  occupiedByLabel: Record<string, OccupiedSeatView>;
  selectedLabel: string | null;
  ownSeatLabel: string | null;
  focusSeatLabel: string | null;
  focusNonce: number;
  onSelectSeat: (seat: CampusSeatSlot) => void;
};

const AVAILABLE_SEAT = '#F6F1EA';
const AVAILABLE_SEAT_BORDER = '#E4D8CC';
const MAP_MIN_WIDTH = 640;

function initialsFromName(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function SeatingMap({
  occupiedByLabel,
  selectedLabel,
  ownSeatLabel,
  focusSeatLabel,
  focusNonce,
  onSelectSeat,
}: SeatingMapProps) {
  const { colors, radius, spacing, scheme } = useTheme();
  const { t } = useI18n();
  const { isMobile } = useBreakpoint();
  const [mapWidth, setMapWidth] = useState(MAP_MIN_WIDTH);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const layout = CAMPUS_FLOOR_LAYOUT;
  const floorColor = scheme === 'dark' ? '#2A0826' : '#F3EEE8';
  const tableColor = scheme === 'dark' ? '#4A2344' : '#D9CBBF';
  const tableBorder = scheme === 'dark' ? '#63345B' : '#C4B3A6';

  useEffect(() => {
    if (!focusSeatLabel || focusNonce === 0) {
      return;
    }

    const seat = layout.seats.find((item) => item.label === focusSeatLabel);
    if (!seat) {
      return;
    }

    const targetX = Math.max(0, (seat.x / layout.width) * mapWidth - 48);
    scrollRef.current?.scrollTo({ x: targetX, animated: true });

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.getElementById(`campus-seat-${seat.label}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
        inline: 'center',
      });
    }
  }, [focusNonce, focusSeatLabel, layout.seats, layout.width, mapWidth]);

  return (
    <Card>
      <View style={{ gap: spacing.sm }}>
        <AppText variant="heading">{t('campus.seatingTitle')}</AppText>
        <AppText tone="secondary">{t('campus.seatingBody')}</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
          <LegendSwatch color={AVAILABLE_SEAT} borderColor={AVAILABLE_SEAT_BORDER} label={t('campus.legendAvailable')} />
          <LegendSwatch color={brand.red} borderColor={brand.red} label={t('campus.legendOccupied')} />
          <LegendSwatch color={brand.red} borderColor={brand.yellow} label={t('campus.legendOwnSeat')} />
          <LegendSwatch color={colors.accent} borderColor={colors.accent} label={t('campus.legendSelected')} />
        </View>
        {isMobile ? (
          <AppText variant="caption" tone="secondary">
            {t('campus.seatingScrollHint')}
          </AppText>
        ) : null}
        <View
          onLayout={(event) => {
            setMapWidth(Math.max(MAP_MIN_WIDTH, event.nativeEvent.layout.width));
          }}>
          <ScrollView
            ref={scrollRef}
            horizontal
            showsHorizontalScrollIndicator
            contentContainerStyle={{ minWidth: mapWidth }}>
            <View
              style={{
                width: mapWidth,
                minWidth: MAP_MIN_WIDTH,
                aspectRatio: layout.width / layout.height,
                backgroundColor: floorColor,
                borderRadius: radius.md,
                overflow: 'hidden',
                borderWidth: 1,
                borderColor: colors.border,
              }}>
              <View
                style={{
                  position: 'absolute',
                  left: `${(layout.entrance.x / layout.width) * 100}%`,
                  top: `${(layout.entrance.y / layout.height) * 100}%`,
                  width: `${(layout.entrance.width / layout.width) * 100}%`,
                  height: `${(layout.entrance.height / layout.height) * 100}%`,
                  borderRadius: radius.sm,
                  backgroundColor: colors.accent,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <AppText variant="label" style={{ color: brand.deepDark }}>
                  {t('campus.entrance')}
                </AppText>
              </View>

              {layout.tables.map((table) => (
                <View
                  key={table.id}
                  style={{
                    position: 'absolute',
                    left: `${(table.x / layout.width) * 100}%`,
                    top: `${(table.y / layout.height) * 100}%`,
                    width: `${(table.width / layout.width) * 100}%`,
                    height: `${(table.height / layout.height) * 100}%`,
                    borderRadius: radius.sm,
                    backgroundColor: tableColor,
                    borderWidth: 1,
                    borderColor: tableBorder,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <AppText variant="caption" style={{ color: scheme === 'dark' ? colors.text : brand.deepDark, fontSize: 10 }}>
                    {table.side === 'left'
                      ? t('campus.leftTable', { number: table.tableNumber })
                      : t('campus.rightTable', { number: table.tableNumber })}
                  </AppText>
                </View>
              ))}

              {layout.seats.map((seat) => {
                const occupant = occupiedByLabel[seat.label];
                const occupied = Boolean(occupant);
                const selected = selectedLabel === seat.label;
                const ownSeat = ownSeatLabel === seat.label;
                const endDesk = seat.kind === 'end-desk';

                return (
                  <Pressable
                    key={seat.label}
                    nativeID={`campus-seat-${seat.label}`}
                    accessibilityRole="button"
                    accessibilityLabel={
                      ownSeat
                        ? t('campus.ownSeatAccessibility', { label: seat.label })
                        : occupied
                          ? t('campus.occupiedSeatAccessibility', { label: seat.label, name: occupant?.name ?? '' })
                          : t('campus.availableSeatAccessibility', { label: seat.label })
                    }
                    onPress={() => onSelectSeat(seat)}
                    style={{
                      position: 'absolute',
                      left: `${(seat.x / layout.width) * 100}%`,
                      top: `${(seat.y / layout.height) * 100}%`,
                      width: `${(seat.width / layout.width) * 100}%`,
                      height: `${(seat.height / layout.height) * 100}%`,
                      borderRadius: endDesk ? radius.sm : 8,
                      backgroundColor: occupied ? brand.red : endDesk ? tableColor : AVAILABLE_SEAT,
                      borderWidth: ownSeat ? 3 : selected ? 2 : 1,
                      borderColor: ownSeat
                        ? brand.yellow
                        : selected
                          ? colors.accent
                          : occupied
                            ? brand.red
                            : endDesk
                              ? tableBorder
                              : AVAILABLE_SEAT_BORDER,
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}>
                    {occupied && occupant?.avatarUrl ? (
                      <Image source={{ uri: occupant.avatarUrl }} style={{ width: '100%', height: '100%' }} />
                    ) : occupied ? (
                      <AppText variant="caption" style={{ color: brand.white, fontSize: 9 }}>
                        {initialsFromName(occupant?.name ?? '') || 'P'}
                      </AppText>
                    ) : (
                      <AppText
                        variant="caption"
                        style={{ color: endDesk ? (scheme === 'dark' ? colors.text : brand.deepDark) : brand.deepDark, fontSize: 8 }}>
                        {seat.seatNumber}
                      </AppText>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>
    </Card>
  );
}

function LegendSwatch({ color, borderColor, label }: { color: string; borderColor: string; label: string }) {
  const { spacing } = useTheme();

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
      <View
        style={{
          width: 16,
          height: 16,
          borderRadius: 4,
          backgroundColor: color,
          borderWidth: label ? 2 : 1,
          borderColor,
        }}
      />
      <AppText variant="caption">{label}</AppText>
    </View>
  );
}
