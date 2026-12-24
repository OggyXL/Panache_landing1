/**
 * Pure date and time logic for the age and date-time calculators.
 *
 * Calendar dates are plain { year, month, day } values (see lib/calendar),
 * and clock times are handled as "wall-clock" seconds, so results never
 * shift with the time zone or daylight-saving rules of the machine running
 * them. Only the time zone converter deals with real instants, through the
 * browser's Intl time-zone database.
 */
import {
  addDays,
  addMonths,
  compareDates,
  dayNumber,
  daysInMonth,
  isLeapYear,
  monthsAndDaysBetween,
  parseISODate,
  weekdayOf,
  WEEKDAYS,
  type CalendarDate,
} from "@/lib/calendar";

export * from "@/lib/calendar";
export { calculateAge } from "../age/logic";
export { dateDifference } from "../date-difference/logic";

export type Weekday = (typeof WEEKDAYS)[number];

const SECONDS_PER_DAY = 86_400;
/** Hard limit on day-by-day loops (about 300 years). */
export const MAX_DAY_SPAN = 110_000;

// ---------------------------------------------------------------- parsing

/** Parse "YYYY-MM-DD" or throw. */
export function toDate(value: string): CalendarDate {
  const date = parseISODate(value);
  if (!date) throw new RangeError(`"${value}" is not a valid date`);
  return date;
}

/** "HH:MM" or "HH:MM:SS" to seconds after midnight. */
export function parseClock(value: string): number {
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
  if (!match) throw new RangeError(`"${value}" is not a valid time`);
  const [h, m, s = 0] = [match[1], match[2], match[3]].map((x) =>
    x === undefined ? 0 : Number(x),
  );
  if (h > 23 || m > 59 || s > 59)
    throw new RangeError(`"${value}" is not a valid time`);
  return h * 3600 + m * 60 + s;
}

/** A local date and time with no time zone attached. */
export interface WallClock {
  date: CalendarDate;
  /** Seconds after midnight, 0–86 399. */
  seconds: number;
}

/** Parse "YYYY-MM-DDTHH:MM" (seconds optional). */
export function parseWallClock(value: string): WallClock {
  const [d, t] = value.trim().split("T");
  if (!t) throw new RangeError(`"${value}" is not a valid date and time`);
  return { date: toDate(d), seconds: parseClock(t) };
}

/** The wall-clock reading of an instant in the machine's own time zone. */
export function wallClockOf(instant: Date): WallClock {
  return {
    date: {
      year: instant.getFullYear(),
      month: instant.getMonth() + 1,
      day: instant.getDate(),
    },
    seconds:
      instant.getHours() * 3600 +
      instant.getMinutes() * 60 +
      instant.getSeconds(),
  };
}

/** Seconds since 1970-01-01 00:00 on the wall clock. */
export const wallSeconds = (w: WallClock) =>
  dayNumber(w.date) * SECONDS_PER_DAY + w.seconds;

export function fromWallSeconds(total: number): WallClock {
  const days = Math.floor(total / SECONDS_PER_DAY);
  return {
    date: addDays({ year: 1970, month: 1, day: 1 }, days),
    seconds: total - days * SECONDS_PER_DAY,
  };
}

/** Seconds after midnight as "HH:MM" or "HH:MM:SS" (24-hour). */
export function clock24(seconds: number, withSeconds = false): string {
  const s = ((Math.round(seconds) % 86_400) + 86_400) % 86_400;
  const hh = String(Math.floor(s / 3600)).padStart(2, "0");
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return withSeconds || s % 60 ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;
}

/** Seconds after midnight as "2:05 PM". */
export function clock12(seconds: number): string {
  const s = ((Math.round(seconds) % 86_400) + 86_400) % 86_400;
  const h = Math.floor(s / 3600);
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const sec = s % 60 ? `:${String(s % 60).padStart(2, "0")}` : "";
  return `${h % 12 || 12}:${m}${sec} ${h < 12 ? "AM" : "PM"}`;
}

export interface Hms {
  negative: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/** Split a number of seconds into days, hours, minutes and seconds. */
export function splitSeconds(total: number): Hms {
  const negative = total < 0;
  let s = Math.round(Math.abs(total));
  const days = Math.floor(s / 86_400);
  s -= days * 86_400;
  const hours = Math.floor(s / 3600);
  s -= hours * 3600;
  const minutes = Math.floor(s / 60);
  return { negative, days, hours, minutes, seconds: s - minutes * 60 };
}

/** "1 day 2 h 5 min 3 s"; omits zero parts (shows "0 s" for zero). */
export function formatHms(total: number, useDays = true): string {
  const p = splitSeconds(total);
  const hours = useDays ? p.hours : p.hours + p.days * 24;
  const parts: string[] = [];
  if (useDays && p.days)
    parts.push(`${p.days} ${p.days === 1 ? "day" : "days"}`);
  if (hours) parts.push(`${hours} h`);
  if (p.minutes) parts.push(`${p.minutes} min`);
  if (p.seconds || parts.length === 0) parts.push(`${p.seconds} s`);
  return (p.negative && total !== 0 ? "−" : "") + parts.join(" ");
}

/** "1 year, 2 months, 3 days" with singular/plural handled. */
export function ymd(years: number, months: number, days: number): string {
  const unit = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;
  return [unit(years, "year"), unit(months, "month"), unit(days, "day")].join(
    ", ",
  );
}

// ---------------------------------------------------------------- age

/** How 29 February birthdays are observed in non-leap years. */
export type LeapBirthday = "feb28" | "mar1";

/** The birthday of someone born on `birth`, in `year`. */
export function birthdayIn(
  birth: CalendarDate,
  year: number,
  leap: LeapBirthday = "feb28",
): CalendarDate {
  if (birth.month === 2 && birth.day === 29 && !isLeapYear(year))
    return leap === "mar1"
      ? { year, month: 3, day: 1 }
      : { year, month: 2, day: 28 };
  return { year, month: birth.month, day: birth.day };
}

export interface NextBirthday {
  date: CalendarDate;
  weekday: Weekday;
  daysUntil: number;
  /** Age reached on that birthday. */
  turning: number;
  isToday: boolean;
}

/** The next birthday on or after `asOf`. */
export function nextBirthday(
  birth: CalendarDate,
  asOf: CalendarDate,
  leap: LeapBirthday = "feb28",
): NextBirthday {
  if (compareDates(asOf, birth) < 0)
    throw new RangeError("The date of birth must not be after today");
  let date = birthdayIn(birth, asOf.year, leap);
  if (compareDates(date, asOf) < 0)
    date = birthdayIn(birth, asOf.year + 1, leap);
  const daysUntil = dayNumber(date) - dayNumber(asOf);
  return {
    date,
    weekday: weekdayOf(date),
    daysUntil,
    turning: date.year - birth.year,
    isToday: daysUntil === 0,
  };
}

/** Birthdays from `fromYear` for `count` years, with the age reached. */
export function birthdaysFrom(
  birth: CalendarDate,
  fromYear: number,
  count: number,
  leap: LeapBirthday = "feb28",
): { date: CalendarDate; weekday: Weekday; age: number }[] {
  const list = [];
  for (
    let year = Math.max(fromYear, birth.year + 1);
    list.length < count;
    year++
  ) {
    if (year > 9999) break;
    const date = birthdayIn(birth, year, leap);
    list.push({ date, weekday: weekdayOf(date), age: year - birth.year });
  }
  return list;
}

export interface AgeInUnits {
  totalSeconds: number;
  totalMinutes: number;
  totalHours: number;
  totalDays: number;
}

/**
 * Time lived between two wall-clock moments. Daylight-saving shifts are
 * ignored (a day always has 24 hours), which matches India and most of Asia.
 */
export function ageInUnits(birth: WallClock, asOf: WallClock): AgeInUnits {
  const totalSeconds = wallSeconds(asOf) - wallSeconds(birth);
  if (totalSeconds < 0)
    throw new RangeError("The date of birth must be before the 'as of' moment");
  return {
    totalSeconds,
    totalMinutes: Math.floor(totalSeconds / 60),
    totalHours: Math.floor(totalSeconds / 3600),
    totalDays: Math.floor(totalSeconds / SECONDS_PER_DAY),
  };
}

// ---- Zodiac

export interface WesternSign {
  name: string;
  symbol: string;
  /** Inclusive range as [month, day] pairs. */
  from: [number, number];
  to: [number, number];
  element: string;
}

/** Common tropical date ranges; sources differ by a day at most cusps. */
export const WESTERN_SIGNS: WesternSign[] = [
  {
    name: "Capricorn",
    symbol: "♑",
    from: [12, 22],
    to: [1, 19],
    element: "Earth",
  },
  {
    name: "Aquarius",
    symbol: "♒",
    from: [1, 20],
    to: [2, 18],
    element: "Air",
  },
  {
    name: "Pisces",
    symbol: "♓",
    from: [2, 19],
    to: [3, 20],
    element: "Water",
  },
  { name: "Aries", symbol: "♈", from: [3, 21], to: [4, 19], element: "Fire" },
  {
    name: "Taurus",
    symbol: "♉",
    from: [4, 20],
    to: [5, 20],
    element: "Earth",
  },
  { name: "Gemini", symbol: "♊", from: [5, 21], to: [6, 20], element: "Air" },
  {
    name: "Cancer",
    symbol: "♋",
    from: [6, 21],
    to: [7, 22],
    element: "Water",
  },
  { name: "Leo", symbol: "♌", from: [7, 23], to: [8, 22], element: "Fire" },
  { name: "Virgo", symbol: "♍", from: [8, 23], to: [9, 22], element: "Earth" },
  { name: "Libra", symbol: "♎", from: [9, 23], to: [10, 22], element: "Air" },
  {
    name: "Scorpio",
    symbol: "♏",
    from: [10, 23],
    to: [11, 21],
    element: "Water",
  },
  {
    name: "Sagittarius",
    symbol: "♐",
    from: [11, 22],
    to: [12, 21],
    element: "Fire",
  },
];

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const signRange = (s: WesternSign) =>
  `${s.from[1]} ${MONTH_SHORT[s.from[0] - 1]} – ${s.to[1]} ${MONTH_SHORT[s.to[0] - 1]}`;

export function westernSign(month: number, day: number): WesternSign {
  const key = month * 100 + day;
  for (const sign of WESTERN_SIGNS.slice(1)) {
    const from = sign.from[0] * 100 + sign.from[1];
    const to = sign.to[0] * 100 + sign.to[1];
    if (key >= from && key <= to) return sign;
  }
  return WESTERN_SIGNS[0]; // Capricorn wraps the year end
}

/** True when the date is within one day of a sign boundary. */
export function isCusp(date: CalendarDate): boolean {
  const sign = westernSign(date.month, date.day);
  const before = addDays(date, -1);
  const after = addDays(date, 1);
  return (
    westernSign(before.month, before.day) !== sign ||
    westernSign(after.month, after.day) !== sign
  );
}

export const CHINESE_ANIMALS = [
  "Rat",
  "Ox",
  "Tiger",
  "Rabbit",
  "Dragon",
  "Snake",
  "Horse",
  "Goat",
  "Monkey",
  "Rooster",
  "Dog",
  "Pig",
];
const ELEMENTS = ["Metal", "Water", "Wood", "Fire", "Earth"];

/** Chinese zodiac animal and element by Gregorian year (1900 = Metal Rat). */
export function chineseZodiac(year: number): {
  animal: string;
  element: string;
} {
  const i = (((year - 1900) % 12) + 12) % 12;
  const lastDigit = ((year % 10) + 10) % 10;
  return {
    animal: CHINESE_ANIMALS[i],
    element: ELEMENTS[Math.floor(lastDigit / 2)],
  };
}

// ---- Retirement

export type RetirementRule = "birthday" | "month-end";

/**
 * Date on which someone born on `birth` retires at `age`.
 * - "birthday": the day they turn that age (29 Feb → 28 Feb).
 * - "month-end": the last day of the month in which they turn that age; if
 *   born on the 1st, the last day of the previous month (Indian government
 *   practice, FR 56).
 */
export function retirementDate(
  birth: CalendarDate,
  age: number,
  rule: RetirementRule = "birthday",
): CalendarDate {
  const turns = addMonths(birth, Math.round(age * 12));
  if (rule === "birthday") return turns;
  const month = birth.day === 1 ? addMonths(turns, -1) : turns;
  return { ...month, day: daysInMonth(month.year, month.month) };
}

// ---------------------------------------------------------------- date maths

export interface DateOffset {
  years: number;
  months: number;
  weeks: number;
  days: number;
}

export interface ShiftResult {
  date: CalendarDate;
  /** Date after applying years and months, before weeks and days. */
  afterMonths: CalendarDate;
  /** True when the day was clamped to a shorter month (31 Jan + 1 month). */
  clamped: boolean;
}

/**
 * Add (sign 1) or subtract (sign −1) an offset: years and months first,
 * clamping the day to the month's length, then weeks and days.
 */
export function shiftDate(
  date: CalendarDate,
  offset: DateOffset,
  sign: 1 | -1 = 1,
): ShiftResult {
  const afterMonths = addMonths(
    date,
    sign * (offset.years * 12 + offset.months),
  );
  const result = addDays(afterMonths, sign * (offset.weeks * 7 + offset.days));
  if (result.year < 1 || result.year > 9999)
    throw new RangeError("The result is outside the years 1 to 9999");
  return {
    date: result,
    afterMonths,
    clamped: afterMonths.day !== date.day,
  };
}

// ---- Working and business days

export type Weekend = "sat-sun" | "sun" | "fri-sat";

const WEEKEND_DAYS: Record<Weekend, number[]> = {
  "sat-sun": [6, 0],
  sun: [0],
  "fri-sat": [5, 6],
};

export const isWeekend = (date: CalendarDate, weekend: Weekend) =>
  WEEKEND_DAYS[weekend].includes(WEEKDAYS.indexOf(weekdayOf(date)));

/**
 * Parse a holiday list: dates separated by new lines, commas or semicolons,
 * as YYYY-MM-DD or DD-MM-YYYY / DD/MM/YYYY / DD.MM.YYYY. Returns sorted,
 * unique dates.
 */
export function parseHolidays(text: string, max = 400): CalendarDate[] {
  const entries = text
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (entries.length > max)
    throw new RangeError(`Enter at most ${max} holidays`);
  const seen = new Map<number, CalendarDate>();
  for (const entry of entries) {
    let date: CalendarDate | null = null;
    const iso = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(entry);
    const dmy = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(entry);
    const pad = (s: string) => s.padStart(2, "0");
    if (iso) date = parseISODate(`${iso[1]}-${pad(iso[2])}-${pad(iso[3])}`);
    else if (dmy)
      date = parseISODate(`${dmy[3]}-${pad(dmy[2])}-${pad(dmy[1])}`);
    if (!date)
      throw new RangeError(
        `"${entry}" is not a valid date. Use YYYY-MM-DD or DD-MM-YYYY.`,
      );
    seen.set(dayNumber(date), date);
  }
  return [...seen.entries()].sort((a, b) => a[0] - b[0]).map(([, d]) => d);
}

export interface WorkingDays {
  /** Calendar days in the range, counting both ends. */
  totalDays: number;
  workingDays: number;
  weekendDays: number;
  /** Holidays that fell on a working day inside the range. */
  holidaysExcluded: CalendarDate[];
  /** Holidays inside the range that fell on a weekend anyway. */
  holidaysOnWeekends: number;
}

/** Working days from `start` to `end`, both included. Order does not matter. */
export function workingDays(
  a: CalendarDate,
  b: CalendarDate,
  weekend: Weekend,
  holidays: CalendarDate[] = [],
): WorkingDays {
  const [start, end] = compareDates(a, b) <= 0 ? [a, b] : [b, a];
  const first = dayNumber(start);
  const totalDays = dayNumber(end) - first + 1;
  if (totalDays > MAX_DAY_SPAN)
    throw new RangeError("Choose two dates less than 300 years apart");
  const holidaySet = new Set(holidays.map(dayNumber));
  let working = 0;
  let weekendDays = 0;
  let onWeekends = 0;
  const excluded: CalendarDate[] = [];
  // Weekday index of the first day, then step through the range.
  const firstIndex = WEEKDAYS.indexOf(weekdayOf(start));
  const off = WEEKEND_DAYS[weekend];
  for (let i = 0; i < totalDays; i++) {
    const isOff = off.includes((firstIndex + i) % 7);
    const isHoliday = holidaySet.has(first + i);
    if (isOff) {
      weekendDays++;
      if (isHoliday) onWeekends++;
    } else if (isHoliday) excluded.push(addDays(start, i));
    else working++;
  }
  return {
    totalDays,
    workingDays: working,
    weekendDays,
    holidaysExcluded: excluded,
    holidaysOnWeekends: onWeekends,
  };
}

/**
 * Move `count` business days from `start` (negative to go back). The start
 * date itself is not counted: 1 business day after a Friday is Monday.
 */
export function addBusinessDays(
  start: CalendarDate,
  count: number,
  weekend: Weekend,
  holidays: CalendarDate[] = [],
): { date: CalendarDate; calendarDays: number; skipped: number } {
  if (!Number.isInteger(count))
    throw new RangeError("Business days must be a whole number");
  const holidaySet = new Set(holidays.map(dayNumber));
  const step = count < 0 ? -1 : 1;
  let date = start;
  let remaining = Math.abs(count);
  let skipped = 0;
  let calendarDays = 0;
  while (remaining > 0) {
    date = addDays(date, step);
    calendarDays++;
    if (calendarDays > MAX_DAY_SPAN)
      throw new RangeError("The result is too far away");
    if (isWeekend(date, weekend) || holidaySet.has(dayNumber(date))) skipped++;
    else remaining--;
  }
  return { date, calendarDays, skipped };
}

// ---- Time durations

/**
 * Duration from one clock time to another. If the end is earlier than the
 * start, the end is taken to be on the next day (overnight shift).
 */
export function clockDuration(
  start: number,
  end: number,
): { seconds: number; overnight: boolean } {
  const overnight = end < start;
  return { seconds: overnight ? end + 86_400 - start : end - start, overnight };
}

/** Add seconds to a clock time: the new time and how many days it moved. */
export function addToClock(
  clock: number,
  deltaSeconds: number,
): { seconds: number; dayOffset: number } {
  const total = clock + Math.round(deltaSeconds);
  const dayOffset = Math.floor(total / 86_400);
  return { seconds: total - dayOffset * 86_400, dayOffset };
}

export const toSeconds = (h = 0, m = 0, s = 0) => h * 3600 + m * 60 + s;

// ---- ISO weeks

/** ISO 8601 weekday, Monday = 1 … Sunday = 7. */
export const isoWeekday = (date: CalendarDate) =>
  ((WEEKDAYS.indexOf(weekdayOf(date)) + 6) % 7) + 1;

/** ISO week number and week-numbering year. */
export function isoWeek(date: CalendarDate): {
  week: number;
  weekYear: number;
} {
  // The Thursday of the same ISO week decides the year.
  const thursday = addDays(date, 4 - isoWeekday(date));
  const jan1 = { year: thursday.year, month: 1, day: 1 };
  const week = Math.floor((dayNumber(thursday) - dayNumber(jan1)) / 7) + 1;
  return { week, weekYear: thursday.year };
}

/** 52 or 53: the number of ISO weeks in a week-numbering year. */
export function isoWeeksInYear(year: number): number {
  return isoWeek({ year, month: 12, day: 28 }).week;
}

/** Monday of ISO week `week` of `weekYear`. */
export function isoWeekStart(weekYear: number, week: number): CalendarDate {
  if (!Number.isInteger(week) || week < 1 || week > isoWeeksInYear(weekYear))
    throw new RangeError(
      `${weekYear} has ${isoWeeksInYear(weekYear)} ISO weeks; choose a week from 1 to ${isoWeeksInYear(weekYear)}`,
    );
  const jan4 = { year: weekYear, month: 1, day: 4 };
  const week1Monday = addDays(jan4, 1 - isoWeekday(jan4));
  return addDays(week1Monday, (week - 1) * 7);
}

// ---- Leap years

export function nextLeapYear(year: number): number {
  let y = year + 1;
  while (!isLeapYear(y)) y++;
  return y;
}

export function previousLeapYear(year: number): number | null {
  let y = year - 1;
  while (y >= 1 && !isLeapYear(y)) y--;
  return y >= 1 ? y : null;
}

/** Why a year is or is not a leap year, as worked steps. */
export function leapYearSteps(year: number): string[] {
  const steps = [
    `${year} ÷ 4 = ${year / 4}${year % 4 === 0 ? " (divisible)" : " (not divisible)"}`,
  ];
  if (year % 4 !== 0) return [...steps, `${year} is not a leap year`];
  steps.push(
    `${year} ÷ 100 = ${year / 100}${year % 100 === 0 ? " (divisible)" : " (not divisible)"}`,
  );
  if (year % 100 !== 0)
    return [
      ...steps,
      `Divisible by 4 but not by 100, so ${year} is a leap year`,
    ];
  steps.push(
    `${year} ÷ 400 = ${year / 400}${year % 400 === 0 ? " (divisible)" : " (not divisible)"}`,
  );
  return [
    ...steps,
    year % 400 === 0
      ? `A century year divisible by 400, so ${year} is a leap year`
      : `A century year not divisible by 400, so ${year} is not a leap year`,
  ];
}

// ---- Calendar

export type WeekStart = "mon" | "sun";

/** Weekday column headers for a calendar starting on Monday or Sunday. */
export function calendarHeaders(start: WeekStart): string[] {
  const names = WEEKDAYS.map((d) => d.slice(0, 3));
  return start === "mon" ? [...names.slice(1), names[0]] : names;
}

/**
 * A month as weeks of 7 cells, each the day number or "" for padding.
 */
export function monthGrid(
  year: number,
  month: number,
  start: WeekStart,
): string[][] {
  const first = WEEKDAYS.indexOf(weekdayOf({ year, month, day: 1 }));
  const lead = start === "mon" ? (first + 6) % 7 : first;
  const cells: string[] = Array.from({ length: lead }, () => "");
  for (let d = 1; d <= daysInMonth(year, month); d++) cells.push(String(d));
  while (cells.length % 7) cells.push("");
  const weeks: string[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

// ---------------------------------------------------------------- time zones

export const TIME_ZONES: { value: string; label: string }[] = [
  { value: "UTC", label: "UTC (Coordinated Universal Time)" },
  { value: "Asia/Kolkata", label: "India – IST (Asia/Kolkata)" },
  { value: "Asia/Dubai", label: "Dubai, UAE (Asia/Dubai)" },
  { value: "Asia/Riyadh", label: "Riyadh, Saudi Arabia (Asia/Riyadh)" },
  { value: "Asia/Qatar", label: "Doha, Qatar (Asia/Qatar)" },
  { value: "Asia/Karachi", label: "Karachi, Pakistan (Asia/Karachi)" },
  { value: "Asia/Kathmandu", label: "Kathmandu, Nepal (Asia/Kathmandu)" },
  { value: "Asia/Dhaka", label: "Dhaka, Bangladesh (Asia/Dhaka)" },
  { value: "Asia/Colombo", label: "Colombo, Sri Lanka (Asia/Colombo)" },
  { value: "Asia/Bangkok", label: "Bangkok, Thailand (Asia/Bangkok)" },
  { value: "Asia/Jakarta", label: "Jakarta, Indonesia (Asia/Jakarta)" },
  { value: "Asia/Singapore", label: "Singapore (Asia/Singapore)" },
  { value: "Asia/Kuala_Lumpur", label: "Kuala Lumpur, Malaysia" },
  { value: "Asia/Hong_Kong", label: "Hong Kong (Asia/Hong_Kong)" },
  { value: "Asia/Shanghai", label: "China (Asia/Shanghai)" },
  { value: "Asia/Tokyo", label: "Tokyo, Japan (Asia/Tokyo)" },
  { value: "Asia/Seoul", label: "Seoul, South Korea (Asia/Seoul)" },
  { value: "Australia/Perth", label: "Perth, Australia" },
  { value: "Australia/Sydney", label: "Sydney, Australia" },
  { value: "Pacific/Auckland", label: "Auckland, New Zealand" },
  { value: "Europe/London", label: "London, UK (Europe/London)" },
  { value: "Europe/Dublin", label: "Dublin, Ireland (Europe/Dublin)" },
  { value: "Europe/Paris", label: "Paris, France (Europe/Paris)" },
  { value: "Europe/Berlin", label: "Berlin, Germany (Europe/Berlin)" },
  { value: "Europe/Amsterdam", label: "Amsterdam, Netherlands" },
  { value: "Europe/Zurich", label: "Zurich, Switzerland" },
  { value: "Europe/Istanbul", label: "Istanbul, Türkiye" },
  { value: "Europe/Moscow", label: "Moscow, Russia" },
  { value: "Africa/Cairo", label: "Cairo, Egypt" },
  { value: "Africa/Nairobi", label: "Nairobi, Kenya" },
  { value: "Africa/Lagos", label: "Lagos, Nigeria" },
  { value: "Africa/Johannesburg", label: "Johannesburg, South Africa" },
  { value: "America/New_York", label: "New York, US Eastern" },
  { value: "America/Toronto", label: "Toronto, Canada" },
  { value: "America/Chicago", label: "Chicago, US Central" },
  { value: "America/Denver", label: "Denver, US Mountain" },
  { value: "America/Phoenix", label: "Phoenix, Arizona (no DST)" },
  { value: "America/Los_Angeles", label: "Los Angeles, US Pacific" },
  { value: "America/Vancouver", label: "Vancouver, Canada" },
  { value: "America/Anchorage", label: "Anchorage, Alaska" },
  { value: "Pacific/Honolulu", label: "Honolulu, Hawaii" },
  { value: "America/Mexico_City", label: "Mexico City, Mexico" },
  { value: "America/Sao_Paulo", label: "São Paulo, Brazil" },
];

const formatters = new Map<string, Intl.DateTimeFormat>();
function formatterFor(zone: string): Intl.DateTimeFormat {
  let f = formatters.get(zone);
  if (!f) {
    try {
      f = new Intl.DateTimeFormat("en-US", {
        timeZone: zone,
        hourCycle: "h23",
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
        era: "short",
      });
    } catch {
      throw new RangeError(`Unknown time zone "${zone}"`);
    }
    formatters.set(zone, f);
  }
  return f;
}

/** The wall clock of instant `ms` (Unix milliseconds) in `zone`. */
export function wallClockIn(zone: string, ms: number): WallClock {
  const parts: Record<string, string> = {};
  for (const p of formatterFor(zone).formatToParts(new Date(ms)))
    parts[p.type] = p.value;
  const year = Number(parts.year) * (parts.era === "BC" ? -1 : 1);
  return {
    date: { year, month: Number(parts.month), day: Number(parts.day) },
    seconds:
      (Number(parts.hour) % 24) * 3600 +
      Number(parts.minute) * 60 +
      Number(parts.second),
  };
}

/** UTC offset of `zone` at instant `ms`, in seconds (IST = 19 800). */
export function offsetSeconds(zone: string, ms: number): number {
  const wholeSecond = Math.floor(ms / 1000) * 1000;
  return wallSeconds(wallClockIn(zone, wholeSecond)) - wholeSecond / 1000;
}

/** "UTC+05:30", "UTC−04:00", "UTC+00:00". */
export function formatOffset(seconds: number): string {
  const sign = seconds < 0 ? "−" : "+";
  const abs = Math.abs(Math.round(seconds / 60));
  return `UTC${sign}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`;
}

export interface ZonedInstant {
  /** Unix milliseconds. */
  ms: number;
  /** "gap": the wall time does not exist (clocks jumped forward) and was moved forward. */
  status: "ok" | "gap" | "ambiguous";
}

/**
 * The instant at which `zone`'s clocks show `wall`. In a daylight-saving
 * gap the time is moved forward by the gap; in an overlap (clocks went back)
 * the earlier of the two instants is used.
 */
export function zonedToInstant(wall: WallClock, zone: string): ZonedInstant {
  const local = wallSeconds(wall);
  const candidates = new Set<number>();
  // Offsets either side of the moment cover any transition near it.
  for (const probe of [local - 86_400, local, local + 86_400]) {
    const offset = offsetSeconds(zone, probe * 1000);
    const utc = local - offset;
    if (wallSeconds(wallClockIn(zone, utc * 1000)) === local)
      candidates.add(utc);
  }
  const sorted = [...candidates].sort((a, b) => a - b);
  if (sorted.length > 0)
    return {
      ms: sorted[0] * 1000,
      status: sorted.length > 1 ? "ambiguous" : "ok",
    };
  // Gap: use the offset in force before the jump, which lands after it.
  const before = offsetSeconds(zone, (local - 86_400) * 1000);
  return { ms: (local - before) * 1000, status: "gap" };
}

/** Days between two calendar dates' day numbers, as text ("same day", "next day"). */
export function dayShiftLabel(from: CalendarDate, to: CalendarDate): string {
  const diff = dayNumber(to) - dayNumber(from);
  if (diff === 0) return "same day";
  if (diff === 1) return "next day";
  if (diff === -1) return "previous day";
  return diff > 0 ? `${diff} days later` : `${-diff} days earlier`;
}
