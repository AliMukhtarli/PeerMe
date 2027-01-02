export const STUDY_SESSION_TIME_ZONE = 'Asia/Baku';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^(\d{2}):(\d{2})$/;
const BAKU_OFFSET = '+04:00';

type CalendarDate = {
  year: number;
  month: number;
  day: number;
};

type ClockTime = {
  hour: number;
  minute: number;
};

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const utc = new Date(Date.UTC(year, month - 1, day));
  return utc.getUTCFullYear() === year && utc.getUTCMonth() === month - 1 && utc.getUTCDate() === day;
}

export function parseBakuDate(value: string): CalendarDate | null {
  const match = DATE_PATTERN.exec(value.trim());
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (!isValidCalendarDate(year, month, day)) {
    return null;
  }

  return { year, month, day };
}

export function parseBakuTime(value: string): ClockTime | null {
  const match = TIME_PATTERN.exec(value.trim());
  if (!match) {
    return null;
  }

  const hour = Number(match[1]);
  const minute = Number(match[2]);

  if (hour > 23 || minute > 59) {
    return null;
  }

  return { hour, minute };
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function getBakuDateTimeParts(instant: Date): { date: string; time: string } | null {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: STUDY_SESSION_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(instant);

  const lookup = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  if (!lookup.year || !lookup.month || !lookup.day || !lookup.hour || !lookup.minute) {
    return null;
  }

  return {
    date: `${lookup.year}-${lookup.month}-${lookup.day}`,
    time: `${lookup.hour}:${lookup.minute}`,
  };
}

export function getBakuTodayDate(now = new Date()): string {
  return getBakuDateTimeParts(now)?.date ?? now.toISOString().slice(0, 10);
}

export function pickerDateFromBakuWallClock(dateValue: string, timeValue: string): Date {
  const date = parseBakuDate(dateValue);
  const time = parseBakuTime(timeValue) ?? { hour: 0, minute: 0 };

  if (!date) {
    return new Date();
  }

  return new Date(date.year, date.month - 1, date.day, time.hour, time.minute, 0, 0);
}

export function bakuWallClockFromPickerDate(value: Date): { date: string; time: string } {
  return {
    date: `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`,
    time: `${pad(value.getHours())}:${pad(value.getMinutes())}`,
  };
}

export function bakuInstantFromWallClock(dateValue: string, timeValue: string): Date | null {
  const iso = bakuDateTimeToUtcIso(dateValue, timeValue);
  return iso ? new Date(iso) : null;
}

export function bakuDateTimeToUtcIso(dateValue: string, timeValue: string): string | null {
  const date = parseBakuDate(dateValue);
  const time = parseBakuTime(timeValue);

  if (!date || !time) {
    return null;
  }

  const instant = new Date(`${dateValue.trim()}T${timeValue.trim()}:00${BAKU_OFFSET}`);
  if (Number.isNaN(instant.getTime())) {
    return null;
  }

  const roundTrip = getBakuDateTimeParts(instant);
  if (!roundTrip || roundTrip.date !== dateValue.trim() || roundTrip.time !== timeValue.trim()) {
    return null;
  }

  return instant.toISOString();
}

export function isFutureIsoTimestamp(value: string, now = Date.now()): boolean {
  const instant = new Date(value);
  return !Number.isNaN(instant.getTime()) && instant.getTime() > now;
}

export function formatDateTimeInBaku(value: string | Date, locale: string): string {
  return new Date(value).toLocaleString(locale, {
    timeZone: STUDY_SESSION_TIME_ZONE,
    hour12: false,
    hourCycle: 'h23',
  });
}
