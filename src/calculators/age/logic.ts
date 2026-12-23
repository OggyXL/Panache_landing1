import {
  compareDates,
  dayNumber,
  daysInMonth,
  monthsAndDaysBetween,
  weekdayOf,
  WEEKDAYS,
  type CalendarDate,
} from "@/lib/calendar";

export * from "@/lib/calendar";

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

  const { totalMonths, days } = monthsAndDaysBetween(birth, asOf);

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
    days,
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
