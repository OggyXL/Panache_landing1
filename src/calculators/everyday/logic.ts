/**
 * Pure maths for the everyday calculators. Nothing here reads the clock or
 * calls Math.random: "now", "today" and a random source are passed in.
 */

import type { CalendarDate } from "@/lib/calendar";
import {
  compareDates,
  dayNumber,
  daysInMonth,
  monthsAndDaysBetween,
} from "@/lib/calendar";

/* ---------- Random numbers and dice ---------- */

export const MAX_RANDOM_COUNT = 1000;

export interface RandomOptions {
  min: number;
  max: number;
  count: number;
  unique: boolean;
  /** Decimal places (0 for whole numbers). */
  decimals: number;
}

/** Uniform whole number in [lo, hi] from a [0, 1) source. */
export function randomInt(lo: number, hi: number, random: () => number) {
  return lo + Math.min(hi - lo, Math.floor(random() * (hi - lo + 1)));
}

/**
 * Random numbers on the grid of `decimals` places within [min, max].
 * Unique draws use a partial Fisher–Yates shuffle for small ranges and
 * rejection sampling (with a Set) for large ones.
 */
export function randomNumbers(
  opts: RandomOptions,
  random: () => number,
): number[] {
  const { min, max, count, unique, decimals } = opts;
  if (!(max >= min)) throw new Error("Maximum must be at least the minimum");
  if (!Number.isInteger(count) || count < 1 || count > MAX_RANDOM_COUNT)
    throw new Error(`Count must be 1 to ${MAX_RANDOM_COUNT}`);
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 6)
    throw new Error("Decimal places must be 0 to 6");
  const scale = 10 ** decimals;
  const lo = Math.ceil(Math.round(min * scale * 1e6) / 1e6);
  const hi = Math.floor(Math.round(max * scale * 1e6) / 1e6);
  if (hi < lo)
    throw new Error("No numbers with these decimal places lie in the range");
  const size = hi - lo + 1;
  if (!Number.isSafeInteger(size))
    throw new Error("The range is too large; narrow it or use fewer decimals");
  const out: number[] = [];
  if (!unique) {
    for (let i = 0; i < count; i++) out.push(randomInt(lo, hi, random));
  } else {
    if (count > size)
      throw new Error(
        `Only ${size} different numbers exist in this range, fewer than ${count}`,
      );
    if (size <= 10_000) {
      const pool = Array.from({ length: size }, (_, i) => lo + i);
      for (let i = 0; i < count; i++) {
        const j = randomInt(i, size - 1, random);
        [pool[i], pool[j]] = [pool[j], pool[i]];
        out.push(pool[i]);
      }
    } else {
      const seen = new Set<number>();
      while (out.length < count) {
        const v = randomInt(lo, hi, random);
        if (!seen.has(v)) {
          seen.add(v);
          out.push(v);
        }
      }
    }
  }
  return out.map((v) => Number((v / scale).toFixed(decimals)));
}

export const MAX_DICE = 100;
export const MAX_SIDES = 1000;

export function rollDice(
  dice: number,
  sides: number,
  random: () => number,
): number[] {
  if (!Number.isInteger(dice) || dice < 1 || dice > MAX_DICE)
    throw new Error(`Number of dice must be 1 to ${MAX_DICE}`);
  if (!Number.isInteger(sides) || sides < 2 || sides > MAX_SIDES)
    throw new Error(`Sides must be 2 to ${MAX_SIDES}`);
  return Array.from({ length: dice }, () => randomInt(1, sides, random));
}

/* ---------- Dates, anniversaries and countdowns ---------- */

/**
 * The `years`-th anniversary of `start`. A 29 February date falls on
 * 28 February in non-leap years.
 */
export function anniversaryDate(
  start: CalendarDate,
  years: number,
): CalendarDate {
  const year = start.year + years;
  return {
    year,
    month: start.month,
    day: Math.min(start.day, daysInMonth(year, start.month)),
  };
}

export interface AnniversaryInfo {
  yearsCompleted: number;
  totalDays: number;
  /** Months and days since the last anniversary. */
  sinceLast: { months: number; days: number };
  next: CalendarDate;
  nextNumber: number;
  daysToNext: number;
  isToday: boolean;
}

export function anniversary(
  start: CalendarDate,
  today: CalendarDate,
): AnniversaryInfo {
  if (compareDates(start, today) > 0)
    throw new Error("The start date is in the future");
  let years = today.year - start.year;
  if (compareDates(anniversaryDate(start, years), today) > 0) years -= 1;
  const last = anniversaryDate(start, years);
  const isToday = years > 0 && compareDates(last, today) === 0;
  const nextNumber = isToday ? years : years + 1;
  const next = anniversaryDate(start, nextNumber);
  const since = monthsAndDaysBetween(last, today);
  return {
    yearsCompleted: years,
    totalDays: dayNumber(today) - dayNumber(start),
    sinceLast: { months: since.totalMonths, days: since.days },
    next,
    nextNumber,
    daysToNext: dayNumber(next) - dayNumber(today),
    isToday,
  };
}

/**
 * Traditional (Western) wedding anniversary themes. Only the widely agreed
 * years are listed; other years vary between lists and countries.
 */
export const ANNIVERSARY_GIFTS: Record<number, string> = {
  1: "Paper",
  2: "Cotton",
  3: "Leather",
  5: "Wood",
  10: "Tin",
  15: "Crystal",
  20: "China",
  25: "Silver",
  30: "Pearl",
  35: "Coral",
  40: "Ruby",
  45: "Sapphire",
  50: "Gold",
  55: "Emerald",
  60: "Diamond",
};

/** Ordinal: 1st, 2nd, 3rd, 11th, 22nd… */
export function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  return `${n}${{ 1: "st", 2: "nd", 3: "rd" }[n % 10] ?? "th"}`;
}

/** Local Date from "YYYY-MM-DDTHH:MM" (no clock access). */
export function parseLocalDateTime(value: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!m) throw new Error("Enter a date and time");
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const date = new Date(2000, 0, 1, 0, 0, 0, 0);
  date.setFullYear(y, mo - 1, d);
  date.setHours(h, mi, 0, 0);
  return date;
}

export interface Countdown {
  past: boolean;
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/** Time from `now` to `target` (or since it, if it has passed). */
export function countdown(now: Date, target: Date): Countdown {
  const diff = target.getTime() - now.getTime();
  const totalMs = Math.abs(diff);
  const totalSeconds = Math.floor(totalMs / 1000);
  return {
    past: diff < 0,
    totalMs,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export function formatCountdown(c: Countdown): string {
  const dayWord = c.days === 1 ? "day" : "days";
  return `${new Intl.NumberFormat("en-IN").format(c.days)} ${dayWord} ${c.hours} h ${c.minutes} min ${c.seconds} s`;
}

/* ---------- Times of day ---------- */

/** Minutes after midnight for "HH:MM". */
export function minutesOf(time: string): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59)
    throw new Error(`"${time}" is not a valid 24-hour time (HH:MM)`);
  return Number(m[1]) * 60 + Number(m[2]);
}

/** "HH:MM" (24-hour) and "h:mm AM/PM" for minutes after midnight (wraps). */
export function clock(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, "0");
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h).padStart(2, "0")}:${mm} (${h12}:${mm} ${h < 12 ? "AM" : "PM"})`;
}

/** "7 h 30 min" for a number of minutes. */
export function hm(minutes: number): string {
  const total = Math.round(minutes);
  const sign = total < 0 ? "−" : "";
  const abs = Math.abs(total);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  if (!h) return `${sign}${m} min`;
  return m ? `${sign}${h} h ${m} min` : `${sign}${h} h`;
}

/** Minutes from start to end, crossing midnight if end ≤ start. */
export function spanMinutes(start: number, end: number): number {
  return end > start ? end - start : end + 1440 - start;
}

/* ---------- Work hours ---------- */

export interface Shift {
  label: string;
  start: number;
  end: number;
  breakMinutes: number;
  worked: number;
}

export function shift(
  label: string,
  start: string,
  end: string,
  breakMinutes = 0,
): Shift {
  const s = minutesOf(start);
  const e = minutesOf(end);
  if (s === e) throw new Error("Start and end times are the same");
  const span = spanMinutes(s, e);
  if (!(breakMinutes >= 0)) throw new Error("Break cannot be negative");
  if (breakMinutes >= span)
    throw new Error("The break is as long as the shift or longer");
  return { label, start: s, end: e, breakMinutes, worked: span - breakMinutes };
}

export const MAX_TIMESHEET_LINES = 62;

/**
 * Parse a timesheet, one shift per line:
 *   [label] HH:MM-HH:MM [break minutes]
 * e.g. "Mon 09:00-17:30 30". The label is optional; lines that are empty
 * or start with # are skipped. Shifts may cross midnight.
 */
export function parseTimesheet(text: string): Shift[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
  if (!lines.length) throw new Error("Enter at least one line");
  if (lines.length > MAX_TIMESHEET_LINES)
    throw new Error(`At most ${MAX_TIMESHEET_LINES} lines`);
  return lines.map((line, i) => {
    const m =
      /^(.*?)\s*(\d{1,2}:\d{2})\s*(?:-|–|to)\s*(\d{1,2}:\d{2})(?:\s+(\d+(?:\.\d+)?))?\s*(?:min|m)?$/i.exec(
        line,
      );
    if (!m)
      throw new Error(
        `Line ${i + 1} (“${line}”) should look like “Mon 09:00-17:30 30”`,
      );
    try {
      return shift(m[1] || `Line ${i + 1}`, m[2], m[3], Number(m[4] ?? 0));
    } catch (e) {
      throw new Error(`Line ${i + 1}: ${(e as Error).message}`);
    }
  });
}

/**
 * Overtime minutes for a set of shifts: time beyond `dailyLimit` hours in
 * any one shift, plus remaining time beyond `weeklyLimit` hours in total
 * (the "more than 9 hours a day or 48 a week" style of rule).
 */
export function overtimeMinutes(
  shifts: Shift[],
  dailyLimit?: number,
  weeklyLimit?: number,
): number {
  const daily =
    dailyLimit === undefined
      ? 0
      : shifts.reduce((s, x) => s + Math.max(0, x.worked - dailyLimit * 60), 0);
  const total = shifts.reduce((s, x) => s + x.worked, 0);
  const weekly =
    weeklyLimit === undefined
      ? 0
      : Math.max(0, total - daily - weeklyLimit * 60);
  return daily + weekly;
}

export interface Pay {
  regularHours: number;
  overtimeHours: number;
  regularPay: number;
  overtimePay: number;
  total: number;
}

/** Pay for regular and overtime hours. */
export function pay(
  regularHours: number,
  overtimeHours: number,
  rate: number,
  multiplier: number,
): Pay {
  if (!(rate >= 0)) throw new Error("Rate cannot be negative");
  const regularPay = regularHours * rate;
  const overtimePay = overtimeHours * rate * multiplier;
  return {
    regularHours,
    overtimeHours,
    regularPay,
    overtimePay,
    total: regularPay + overtimePay,
  };
}

/* ---------- Sleep ---------- */

export const CYCLE_MINUTES = 90;

/** Bedtimes (minutes after midnight) to wake at `wake` after N cycles. */
export function bedtimesFor(
  wake: number,
  fallAsleep: number,
  cycles: number[],
) {
  return cycles.map((n) => ({
    cycles: n,
    sleep: n * CYCLE_MINUTES,
    time: wake - n * CYCLE_MINUTES - fallAsleep,
  }));
}

export function wakeTimesFor(
  bed: number,
  fallAsleep: number,
  cycles: number[],
) {
  return cycles.map((n) => ({
    cycles: n,
    sleep: n * CYCLE_MINUTES,
    time: bed + fallAsleep + n * CYCLE_MINUTES,
  }));
}

/* ---------- Money: tips and splits (in paise) ---------- */

const toPaise = (rupees: number) => Math.round(rupees * 100);

/** Round paise up to a multiple of `step` rupees (0 = no rounding). */
export function roundUpTo(paise: number, stepRupees: number): number {
  if (!stepRupees) return paise;
  const step = toPaise(stepRupees);
  return Math.ceil(paise / step - 1e-9) * step;
}

export interface Tip {
  tip: number;
  total: number;
  perPerson: number;
  /** Per-person amount after rounding up. */
  perPersonRounded: number;
  /** Tip actually paid once each person rounds up. */
  effectiveTip: number;
  effectiveTipPct: number;
}

export function tip(
  bill: number,
  tipPct: number,
  people: number,
  roundStep = 0,
): Tip {
  if (!(bill > 0)) throw new Error("Bill must be greater than 0");
  if (!(tipPct >= 0)) throw new Error("Tip cannot be negative");
  if (!Number.isInteger(people) || people < 1)
    throw new Error("People must be a whole number of at least 1");
  const billP = toPaise(bill);
  const tipP = Math.round((billP * tipPct) / 100);
  const totalP = billP + tipP;
  const perP = totalP / people;
  const perRounded = roundUpTo(Math.ceil(perP - 1e-9), roundStep);
  const effectiveTipP = perRounded * people - billP;
  return {
    tip: tipP / 100,
    total: totalP / 100,
    perPerson: perP / 100,
    perPersonRounded: perRounded / 100,
    effectiveTip: effectiveTipP / 100,
    effectiveTipPct: (effectiveTipP / billP) * 100,
  };
}

export interface Split {
  tax: number;
  tip: number;
  total: number;
  perPerson: number;
  perPersonRounded: number;
  collected: number;
  extra: number;
}

/**
 * Equal split with optional tax and tip. Tip is on the pre-tax amount
 * unless `tipOnTotal`. Each share is rounded up to `roundStep` rupees.
 */
export function splitBill(
  bill: number,
  people: number,
  taxPct = 0,
  tipPct = 0,
  tipOnTotal = false,
  roundStep = 0,
): Split {
  if (!(bill > 0)) throw new Error("Bill must be greater than 0");
  if (!Number.isInteger(people) || people < 1)
    throw new Error("People must be a whole number of at least 1");
  const billP = toPaise(bill);
  const taxP = Math.round((billP * taxPct) / 100);
  const tipP = Math.round(((tipOnTotal ? billP + taxP : billP) * tipPct) / 100);
  const totalP = billP + taxP + tipP;
  const perRounded = roundUpTo(Math.ceil(totalP / people - 1e-9), roundStep);
  return {
    tax: taxP / 100,
    tip: tipP / 100,
    total: totalP / 100,
    perPerson: totalP / people / 100,
    perPersonRounded: perRounded / 100,
    collected: (perRounded * people) / 100,
    extra: (perRounded * people - totalP) / 100,
  };
}

/* ---------- Slab tariffs ---------- */

export interface Slab {
  /** Units in this slab; Infinity for "rest". */
  size: number;
  rate: number;
}

/**
 * Parse a telescopic tariff like "100 @ 3.5, 200 @ 5, rest @ 7": the first
 * 100 units at 3.5, the next 200 at 5, everything above at 7. Separate
 * slabs with commas, semicolons or new lines. A single "@ 7" or "rest @ 7"
 * is a flat rate.
 */
export function parseSlabs(text: string): Slab[] {
  const parts = text
    .split(/[,;\n]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (!parts.length) throw new Error("Enter at least one slab, e.g. rest @ 7");
  if (parts.length > 20) throw new Error("At most 20 slabs");
  return parts.map((part, i) => {
    const m =
      /^(?:(\d+(?:\.\d+)?)|(rest|above|remaining|all)?)\s*(?:units?|kl|kwh|l)?\s*@\s*(?:₹|rs\.?)?\s*(\d+(?:\.\d+)?)$/i.exec(
        part,
      );
    if (!m)
      throw new Error(`Could not read slab “${part}”; write it like 100 @ 3.5`);
    const size = m[1] !== undefined ? Number(m[1]) : Infinity;
    if (size === Infinity && i !== parts.length - 1)
      throw new Error("“rest” must be the last slab");
    if (!(size > 0))
      throw new Error(`Slab “${part}” must have more than 0 units`);
    return { size, rate: Number(m[3]) };
  });
}

export interface SlabLine {
  from: number;
  to: number;
  units: number;
  rate: number;
  amount: number;
}

/** Charge `units` through telescopic slabs. */
export function slabCharge(units: number, slabs: Slab[]) {
  if (!(units >= 0)) throw new Error("Units cannot be negative");
  const lines: SlabLine[] = [];
  let left = units;
  let from = 0;
  for (const slab of slabs) {
    if (left <= 0) break;
    const used = Math.min(left, slab.size);
    lines.push({
      from,
      to: from + used,
      units: used,
      rate: slab.rate,
      amount: used * slab.rate,
    });
    left -= used;
    from += used;
  }
  if (left > 1e-9) {
    const covered = slabs.reduce((s, x) => s + x.size, 0);
    throw new Error(
      `The slabs only cover ${covered} units; add a final “rest @ rate” slab`,
    );
  }
  return { lines, total: lines.reduce((s, l) => s + l.amount, 0) };
}

/* ---------- Savings goal ---------- */

/**
 * Monthly saving needed to reach `goal` in `months`, starting from
 * `current`, with `annualRate`% compounded monthly and deposits at the end
 * of each month: PMT = (FV − PV(1+i)ⁿ) × i ÷ ((1+i)ⁿ − 1).
 */
export function savingsPerMonth(
  goal: number,
  months: number,
  current = 0,
  annualRate = 0,
): number {
  if (!(goal > 0)) throw new Error("Goal must be greater than 0");
  if (!Number.isInteger(months) || months < 1)
    throw new Error("Months must be a whole number of at least 1");
  if (!(current >= 0)) throw new Error("Current savings cannot be negative");
  if (!(annualRate >= 0)) throw new Error("Interest rate cannot be negative");
  const i = annualRate / 12 / 100;
  const growth = (1 + i) ** months;
  const needed = goal - current * growth;
  if (needed <= 0) return 0;
  return i === 0 ? needed / months : (needed * i) / (growth - 1);
}

/** Month-end balances when saving `pmt` a month. */
export function savingsSchedule(
  months: number,
  pmt: number,
  current: number,
  annualRate: number,
) {
  const i = annualRate / 12 / 100;
  let balance = current;
  let deposits = current;
  const rows: { month: number; deposits: number; balance: number }[] = [];
  for (let m = 1; m <= months; m++) {
    balance = balance * (1 + i) + pmt;
    deposits += pmt;
    rows.push({ month: m, deposits, balance });
  }
  return rows;
}

/** Whole months from `today` to `target` (at least 1). */
export function monthsUntil(today: CalendarDate, target: CalendarDate): number {
  if (compareDates(target, today) <= 0)
    throw new Error("The target date must be after today");
  return Math.max(1, monthsAndDaysBetween(today, target).totalMonths);
}

/* ---------- Percentage split (largest remainder) ---------- */

export interface Share {
  label: string;
  weight: number;
}

/** Parse "Rent 40, Food 25, Savings 35" or "40, 25, 35" (or one per line). */
export function parseShares(text: string): Share[] {
  const parts = text
    .split(/[,;\n]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length < 1) throw new Error("Enter at least one share");
  if (parts.length > 50) throw new Error("At most 50 shares");
  return parts.map((part, i) => {
    const m = /^(.*?)[\s:=]*(\d+(?:\.\d+)?)\s*%?$/.exec(part);
    if (!m) throw new Error(`Could not read “${part}”; write it like Rent 40`);
    return { label: m[1].trim() || `Part ${i + 1}`, weight: Number(m[2]) };
  });
}

/**
 * Split `amount` in proportion to `weights`, rounded to `decimals` places,
 * so the parts add up exactly (Hamilton / largest-remainder method).
 */
export function largestRemainder(
  amount: number,
  weights: number[],
  decimals = 2,
): number[] {
  if (!weights.length) throw new Error("Enter at least one share");
  if (weights.some((w) => !(w >= 0)))
    throw new Error("Shares cannot be negative");
  const sum = weights.reduce((s, w) => s + w, 0);
  if (!(sum > 0)) throw new Error("Shares must add up to more than 0");
  const scale = 10 ** decimals;
  const units = Math.round(amount * scale);
  if (!Number.isSafeInteger(units)) throw new Error("Amount is too large");
  const sign = units < 0 ? -1 : 1;
  const abs = Math.abs(units);
  const quotas = weights.map((w) => (abs * w) / sum);
  const parts = quotas.map((q) => Math.floor(q + 1e-9));
  let left = abs - parts.reduce((s, p) => s + p, 0);
  const order = quotas
    .map((q, i) => ({ i, r: q - Math.floor(q + 1e-9) }))
    .sort((a, b) => b.r - a.r || a.i - b.i);
  for (let k = 0; left > 0; k = (k + 1) % order.length, left--)
    parts[order[k].i] += 1;
  return parts.map((p) => (sign * p) / scale);
}
