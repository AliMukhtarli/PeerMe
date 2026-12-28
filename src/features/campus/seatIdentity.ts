import type { CampusSeat } from '@/types/database';
import type { CampusTableSide } from '@/features/campus/campusLayout';

export type ResolvedCampusSeat = {
  id: string;
  label: string;
  side: CampusTableSide | null;
  tableNumber: number | null;
  seatNumber: number | null;
  x: number;
  y: number;
};

const SEAT_LABEL_PATTERN = /^([LR])(\d+)-(\d+)$/i;

export function parseCampusSeatLabel(label: string): {
  side: CampusTableSide;
  tableNumber: number;
  seatNumber: number;
} | null {
  const match = SEAT_LABEL_PATTERN.exec(label.trim());
  const sideToken = match?.[1];
  const tableToken = match?.[2];
  const seatToken = match?.[3];

  if (!sideToken || !tableToken || !seatToken) {
    return null;
  }

  return {
    side: sideToken.toUpperCase() === 'L' ? 'left' : 'right',
    tableNumber: Number(tableToken),
    seatNumber: Number(seatToken),
  };
}

export function resolveCampusSeat(seat: CampusSeat | null | undefined): ResolvedCampusSeat | null {
  if (!seat) {
    return null;
  }

  const parsed = parseCampusSeatLabel(seat.label);

  return {
    id: seat.id,
    label: seat.label,
    side: parsed?.side ?? null,
    tableNumber: parsed?.tableNumber ?? null,
    seatNumber: parsed?.seatNumber ?? null,
    x: Number(seat.x),
    y: Number(seat.y),
  };
}
