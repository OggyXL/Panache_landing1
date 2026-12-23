/**
 * Pure calendar-date arithmetic shared by the age and date calculators.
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

/** Whole calendar months from `start` to `end` and the days left over. */
export function monthsAndDaysBetween(
  start: CalendarDate,
  end: CalendarDate,
): { totalMonths: number; days: number } {
  if (compareDates(end, start) < 0)
    throw new RangeError("End date is before start date");
  let totalMonths = (end.year - start.year) * 12 + (end.month - start.month);
  let anchor = addMonths(start, totalMonths);
  if (compareDates(anchor, end) > 0) {
    totalMonths -= 1;
    anchor = addMonths(start, totalMonths);
  }
  return { totalMonths, days: dayNumber(end) - dayNumber(anchor) };
}

/** Add whole days (negative to subtract). */
export function addDays(date: CalendarDate, days: number): CalendarDate {
  const d = new Date(0);
  d.setUTCFullYear(date.year, date.month - 1, date.day + days);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}

/** Long English date, e.g. "15 August 2000". Time-zone independent. */
export function formatLongDate(date: CalendarDate): string {
  const d = new Date(0);
  d.setUTCFullYear(date.year, date.month - 1, date.day);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}
