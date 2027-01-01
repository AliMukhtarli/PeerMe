export const CAMPUS_LAYOUT_ID = 'holberton-campus-main';

export const CAMPUS_SEAT_SIZE = 32;
export const CAMPUS_SEAT_GAP = 6;
export const CAMPUS_TABLE_HEIGHT = 42;
export const CAMPUS_ROW_GAP = 8;
export const CAMPUS_TABLE_GAP = 26;
export const CAMPUS_FLOOR_WIDTH = 760;
export const CAMPUS_FLOOR_HEIGHT = 840;
export const CAMPUS_END_DESK_WIDTH = 38;
export const CAMPUS_END_DESK_HEIGHT = 26;

export type CampusTableSide = 'left' | 'right';

export type CampusSeatKind = 'row' | 'end-desk';

export type CampusSeatSlot = {
  label: string;
  side: CampusTableSide;
  tableNumber: number;
  seatNumber: number;
  kind: CampusSeatKind;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type CampusTableSlot = {
  id: string;
  side: CampusTableSide;
  tableNumber: number;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type CampusFloorLayout = {
  id: string;
  width: number;
  height: number;
  entrance: { x: number; y: number; width: number; height: number };
  tables: CampusTableSlot[];
  seats: CampusSeatSlot[];
};

type TableSpec = {
  side: CampusTableSide;
  tableNumber: number;
  seatsAcross: number;
  seatRows: 1 | 2;
};

const TABLE_SPECS: TableSpec[] = [
  { side: 'left', tableNumber: 1, seatsAcross: 5, seatRows: 2 },
  { side: 'left', tableNumber: 2, seatsAcross: 5, seatRows: 2 },
  { side: 'left', tableNumber: 3, seatsAcross: 5, seatRows: 2 },
  { side: 'left', tableNumber: 4, seatsAcross: 5, seatRows: 2 },
  { side: 'left', tableNumber: 5, seatsAcross: 5, seatRows: 1 },
  { side: 'right', tableNumber: 1, seatsAcross: 4, seatRows: 2 },
  { side: 'right', tableNumber: 2, seatsAcross: 4, seatRows: 2 },
  { side: 'right', tableNumber: 3, seatsAcross: 4, seatRows: 2 },
  { side: 'right', tableNumber: 4, seatsAcross: 4, seatRows: 2 },
  { side: 'right', tableNumber: 5, seatsAcross: 5, seatRows: 1 },
];

function tableWidth(seatsAcross: number): number {
  return seatsAcross * CAMPUS_SEAT_SIZE + (seatsAcross - 1) * CAMPUS_SEAT_GAP;
}

function tableBlockHeight(seatRows: 1 | 2): number {
  if (seatRows === 2) {
    return CAMPUS_SEAT_SIZE + CAMPUS_ROW_GAP + CAMPUS_TABLE_HEIGHT + CAMPUS_ROW_GAP + CAMPUS_SEAT_SIZE;
  }

  return CAMPUS_TABLE_HEIGHT + CAMPUS_ROW_GAP + CAMPUS_SEAT_SIZE;
}

function seatLabel(side: CampusTableSide, tableNumber: number, seatNumber: number): string {
  const prefix = side === 'left' ? 'L' : 'R';
  return `${prefix}${tableNumber}-${String(seatNumber).padStart(2, '0')}`;
}

function placeSeatRow(
  seats: CampusSeatSlot[],
  spec: TableSpec,
  startSeatNumber: number,
  tableX: number,
  seatY: number,
): void {
  for (let index = 0; index < spec.seatsAcross; index += 1) {
    const seatNumber = startSeatNumber + index;
    seats.push({
      label: seatLabel(spec.side, spec.tableNumber, seatNumber),
      side: spec.side,
      tableNumber: spec.tableNumber,
      seatNumber,
      kind: 'row',
      x: tableX + index * (CAMPUS_SEAT_SIZE + CAMPUS_SEAT_GAP),
      y: seatY,
      width: CAMPUS_SEAT_SIZE,
      height: CAMPUS_SEAT_SIZE,
    });
  }
}

export function buildCampusFloorLayout(): CampusFloorLayout {
  const tables: CampusTableSlot[] = [];
  const seats: CampusSeatSlot[] = [];
  const startY = 92;
  const leftTableX = 72;
  const rightTwoRowX = 512;
  const rightOneRowX = 512 + (tableWidth(4) - tableWidth(5)) / 2;

  for (const spec of TABLE_SPECS) {
    const width = tableWidth(spec.seatsAcross);
    const y = startY + (spec.tableNumber - 1) * (tableBlockHeight(2) + CAMPUS_TABLE_GAP);
    const x = spec.side === 'left' ? leftTableX : spec.seatRows === 1 ? rightOneRowX : rightTwoRowX;
    const tableY = spec.seatRows === 2 ? y + CAMPUS_SEAT_SIZE + CAMPUS_ROW_GAP : y;

    tables.push({
      id: `${spec.side}-${spec.tableNumber}`,
      side: spec.side,
      tableNumber: spec.tableNumber,
      x,
      y: tableY,
      width,
      height: CAMPUS_TABLE_HEIGHT,
    });

    if (spec.seatRows === 2) {
      placeSeatRow(seats, spec, 1, x, y);
      placeSeatRow(seats, spec, spec.seatsAcross + 1, x, tableY + CAMPUS_TABLE_HEIGHT + CAMPUS_ROW_GAP);
    } else {
      placeSeatRow(seats, spec, 1, x, tableY + CAMPUS_TABLE_HEIGHT + CAMPUS_ROW_GAP);
    }
  }

  // One-person desks sit on the left short side of right tables 2-4,
  // with the same gap used between row seats and their tables.
  // Existing row seats keep their labels, numbers, and coordinates.
  for (const tableNumber of [2, 3, 4] as const) {
    const tableY =
      startY + (tableNumber - 1) * (tableBlockHeight(2) + CAMPUS_TABLE_GAP) + CAMPUS_SEAT_SIZE + CAMPUS_ROW_GAP;
    seats.push({
      label: seatLabel('right', tableNumber, 9),
      side: 'right',
      tableNumber,
      seatNumber: 9,
      kind: 'end-desk',
      x: rightTwoRowX - CAMPUS_END_DESK_WIDTH - CAMPUS_ROW_GAP,
      y: tableY + (CAMPUS_TABLE_HEIGHT - CAMPUS_END_DESK_HEIGHT) / 2,
      width: CAMPUS_END_DESK_WIDTH,
      height: CAMPUS_END_DESK_HEIGHT,
    });
  }

  return {
    id: CAMPUS_LAYOUT_ID,
    width: CAMPUS_FLOOR_WIDTH,
    height: CAMPUS_FLOOR_HEIGHT,
    entrance: {
      x: (CAMPUS_FLOOR_WIDTH - 220) / 2,
      y: 18,
      width: 220,
      height: 48,
    },
    tables,
    seats,
  };
}

export const CAMPUS_FLOOR_LAYOUT = buildCampusFloorLayout();
export const CAMPUS_SEAT_COUNT = CAMPUS_FLOOR_LAYOUT.seats.length;
