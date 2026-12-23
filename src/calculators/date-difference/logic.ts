import {
  addDays,
  compareDates,
  dayNumber,
  monthsAndDaysBetween,
  weekdayOf,
  WEEKDAYS,
  type CalendarDate,
} from "@/lib/calendar";

export interface DateDifference {
  start: CalendarDate;
  end: CalendarDate;
  /** True when the dates were entered in reverse order (end before start). */
  reversed: boolean;
  includeEndDate: boolean;
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalDays: number;
  weeks: number;
  remainderDays: number;
  weekdays: number;
  weekendDays: number;
  totalHours: number;
  totalMinutes: number;
}

/** Number of Monday–Friday days among `count` consecutive days starting at `start`. */
export function countWeekdays(start: CalendarDate, count: number): number {
  const fullWeeks = Math.floor(count / 7);
  let weekdays = fullWeeks * 5;
  const firstDay = WEEKDAYS.indexOf(weekdayOf(start)); // 0 = Sunday
  for (let i = 0; i < count % 7; i++) {
    const day = (firstDay + i) % 7;
    if (day !== 0 && day !== 6) weekdays++;
  }
  return weekdays;
}

/**
 * Difference between two calendar dates. By default the end date is not
 * counted (1 Jan to 2 Jan = 1 day); `includeEndDate` adds it (= 2 days).
 */
export function dateDifference(
  a: CalendarDate,
  b: CalendarDate,
  { includeEndDate = false }: { includeEndDate?: boolean } = {},
): DateDifference {
  const reversed = compareDates(b, a) < 0;
  const start = reversed ? b : a;
  const end = reversed ? a : b;
  const effectiveEnd = includeEndDate ? addDays(end, 1) : end;

  const totalDays = dayNumber(effectiveEnd) - dayNumber(start);
  const { totalMonths, days } = monthsAndDaysBetween(start, effectiveEnd);
  const weekdays = countWeekdays(start, totalDays);

  return {
    start,
    end,
    reversed,
    includeEndDate,
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    days,
    totalMonths,
    totalDays,
    weeks: Math.floor(totalDays / 7),
    remainderDays: totalDays % 7,
    weekdays,
    weekendDays: totalDays - weekdays,
    totalHours: totalDays * 24,
    totalMinutes: totalDays * 24 * 60,
  };
}
