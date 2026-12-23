/**
 * Pure calendar-date age arithmetic.
 *
 * Dates are handled as plain { year, month, day } values, never as local
 * Date objects, so results cannot shift with the user's time zone or
 * daylight-saving changes.
 */

export interface CalendarDate {
  year: number;
  /** 1–12 */
  month: number;
  day: number;
}

export const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  return [
    31,
    isLeapYear(year) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ][month - 1];
}

/** Parse "YYYY-MM-DD", rejecting impossible dates such as 2023-02-29. */
export function parseISODate(value: string): CalendarDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  if (
    year < 1 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > daysInMonth(year, month)
  ) {
    return null;
  }
  return { year, month, day };
}

export function toISODate({ year, month, day }: CalendarDate): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Today's date in the user's local calendar. */
export function todayCalendarDate(now: Date = new Date()): CalendarDate {
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

const MS_PER_DAY = 86_400_000;

/** Days since 1970-01-01 (proleptic Gregorian), valid for years 1–9999. */
export function dayNumber({ year, month, day }: CalendarDate): number {
  const d = new Date(0);
  d.setUTCFullYear(year, month - 1, day); // setUTCFullYear avoids the 0–99 → 19xx quirk of Date.UTC
  return Math.round(d.getTime() / MS_PER_DAY);
}

export function compareDates(a: CalendarDate, b: CalendarDate): number {
  return dayNumber(a) - dayNumber(b);
}

export function weekdayOf(date: CalendarDate): (typeof WEEKDAYS)[number] {
  const d = new Date(0);
  d.setUTCFullYear(date.year, date.month - 1, date.day);
  return WEEKDAYS[d.getUTCDay()];
}

/**
 * Add whole months, clamping the day to the target month's length
 * (Jan 31 + 1 month = Feb 28/29).
 */
export function addMonths(date: CalendarDate, months: number): CalendarDate {
  const index = date.year * 12 + (date.month - 1) + months;
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  return { year, month, day: Math.min(date.day, daysInMonth(year, month)) };
}

export interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalWeeks: number;
  totalDays: number;
  bornOn: (typeof WEEKDAYS)[number];
  nextBirthday: {
    date: CalendarDate;
    weekday: (typeof WEEKDAYS)[number];
    daysUntil: number;
    turning: number;
  };
}

/**
 * Exact age of someone born on `birth`, as of `asOf`.
 *
 * People born on 29 February have their birthday on 28 February in
 * non-leap years.
 */
export function calculateAge(
  birth: CalendarDate,
  asOf: CalendarDate,
): AgeResult {
  if (compareDates(asOf, birth) < 0) {
    throw new RangeError(
      "The date of birth must be on or before the 'as of' date",
    );
  }

  let totalMonths = (asOf.year - birth.year) * 12 + (asOf.month - birth.month);
  let anchor = addMonths(birth, totalMonths);
  if (compareDates(anchor, asOf) > 0) {
    totalMonths -= 1;
    anchor = addMonths(birth, totalMonths);
  }

  const totalDays = dayNumber(asOf) - dayNumber(birth);

  const birthdayIn = (year: number): CalendarDate => ({
    year,
    month: birth.month,
    day: Math.min(birth.day, daysInMonth(year, birth.month)),
  });
  let next = birthdayIn(asOf.year);
  if (compareDates(next, asOf) < 0) next = birthdayIn(asOf.year + 1);

  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    days: dayNumber(asOf) - dayNumber(anchor),
    totalMonths,
    totalWeeks: Math.floor(totalDays / 7),
    totalDays,
    bornOn: weekdayOf(birth),
    nextBirthday: {
      date: next,
      weekday: weekdayOf(next),
      daysUntil: dayNumber(next) - dayNumber(asOf),
      turning: next.year - birth.year,
    },
  };
}
