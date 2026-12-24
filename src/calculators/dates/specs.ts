import { num } from "../formula/format";
import type {
  ComputeContext,
  FormulaMode,
  FormulaResult,
  FormulaSpec,
  InputSpec,
  NumberInput,
  Choices,
  Numbers,
} from "../formula/types";
import { ensure, FieldError, single } from "../formula/types";
import * as d from "./logic";
import type { CalendarDate } from "./logic";

// ---------------------------------------------------------------- helpers

const n0 = (x: number) => num(x, 0);
const long = d.formatLongDate;
const withDay = (date: CalendarDate) => `${long(date)} (${d.weekdayOf(date)})`;
const plural = (n: number, one: string) =>
  `${n0(n)} ${n === 1 ? one : `${one}s`}`;
const weeksAndDays = (days: number) =>
  `${plural(Math.floor(days / 7), "week")} ${plural(days % 7, "day")}`;

const date = (
  id: string,
  label: string,
  extra: Partial<InputSpec> = {},
): InputSpec => ({ id, label, kind: "date", ...extra }) as InputSpec;
const optionalDate = (id: string, label: string, hint: string): InputSpec => ({
  id,
  label,
  kind: "date",
  optional: true,
  hint,
});

const dobInput = date("dob", "Date of birth");
const asOfInput = optionalDate(
  "asOf",
  "Age as of",
  "Leave empty to use today's date.",
);
const leapInput: InputSpec = {
  id: "leap",
  label: "29 February birthdays in non-leap years",
  kind: "select",
  default: "feb28",
  options: [
    { value: "feb28", label: "Celebrate on 28 February" },
    { value: "mar1", label: "Celebrate on 1 March" },
  ],
  hint: "Only matters if you were born on 29 February.",
};

/** A date input's value, or today when it is optional and empty. */
const dateOr = (c: Choices, id: string, ctx: ComputeContext): CalendarDate =>
  c[id] ? d.toDate(c[id]) : ctx.today;

function birthAndAsOf(c: Choices, ctx: ComputeContext) {
  const birth = d.toDate(c.dob);
  const asOf = dateOr(c, "asOf", ctx);
  ensure(
    d.compareDates(birth, asOf) <= 0,
    "dob",
    c.asOf
      ? "The date of birth must be on or before the 'as of' date"
      : "The date of birth cannot be in the future",
  );
  return { birth, asOf };
}

const asOfText = (c: Choices, asOf: CalendarDate) =>
  c.asOf ? long(asOf) : `today (${long(asOf)})`;

const leapNote = (birth: CalendarDate, leap: string) =>
  birth.month === 2 && birth.day === 29
    ? `Born on 29 February: in non-leap years the birthday is taken as ${leap === "mar1" ? "1 March" : "28 February"}.`
    : undefined;

// ---------------------------------------------------------------- age

function ageInDays(n: Numbers, c: Choices, ctx: ComputeContext): FormulaResult {
  const { birth, asOf } = birthAndAsOf(c, ctx);
  const age = d.calculateAge(birth, asOf);
  return {
    rows: [
      {
        label: "Age in days",
        value: plural(age.totalDays, "day"),
        primary: true,
      },
      { label: "Age in weeks", value: weeksAndDays(age.totalDays) },
      { label: "Exact age", value: d.ymd(age.years, age.months, age.days) },
      { label: "Age in months", value: plural(age.totalMonths, "month") },
      {
        label: "Days until next birthday",
        value: plural(age.nextBirthday.daysUntil, "day"),
      },
    ],
    steps: [
      `Count calendar days from ${long(birth)} to ${asOfText(c, asOf)}`,
      `Total = ${n0(age.totalDays)} days (leap days included)`,
      `${n0(age.totalDays)} ÷ 7 = ${weeksAndDays(age.totalDays)}`,
    ],
    note: "The birth date is not counted and the 'as of' date is, so a baby born yesterday is 1 day old.",
  };
}

function ageInMonths(
  n: Numbers,
  c: Choices,
  ctx: ComputeContext,
): FormulaResult {
  const { birth, asOf } = birthAndAsOf(c, ctx);
  const age = d.calculateAge(birth, asOf);
  return {
    rows: [
      {
        label: "Age in months",
        value: `${plural(age.totalMonths, "month")} ${plural(age.days, "day")}`,
        primary: true,
      },
      { label: "Completed months", value: n0(age.totalMonths) },
      { label: "Exact age", value: d.ymd(age.years, age.months, age.days) },
      { label: "Age in weeks", value: weeksAndDays(age.totalDays) },
      { label: "Age in days", value: plural(age.totalDays, "day") },
    ],
    steps: [
      `Exact age = ${d.ymd(age.years, age.months, age.days)}`,
      `Months = ${age.years} × 12 + ${age.months} = ${n0(age.totalMonths)} completed months`,
      `Plus ${plural(age.days, "day")} since the last monthly anniversary`,
    ],
  };
}

type TimeUnit = "hours" | "minutes" | "seconds";

function ageInUnitMode(unit: TimeUnit): FormulaMode {
  return {
    id: "default",
    label: `Age in ${unit}`,
    inputs: [
      dobInput,
      {
        id: "birthTime",
        label: "Time of birth",
        kind: "time",
        optional: true,
        hint: "Optional. Without it, midnight (00:00) is assumed.",
      },
      {
        id: "asOf",
        label: "As of date and time",
        kind: "datetime",
        optional: true,
        hint: "Leave empty to use the current time.",
      },
    ],
    compute: (n, c, ctx) => {
      const birth: d.WallClock = {
        date: d.toDate(c.dob),
        seconds: c.birthTime ? d.parseClock(c.birthTime) : 0,
      };
      const asOf = c.asOf ? d.parseWallClock(c.asOf) : d.wallClockOf(ctx.now);
      ensure(
        d.wallSeconds(birth) <= d.wallSeconds(asOf),
        "dob",
        c.asOf
          ? "The birth moment must be before the 'as of' date and time"
          : "The date and time of birth cannot be in the future",
      );
      const a = d.ageInUnits(birth, asOf);
      const values: Record<TimeUnit, [string, string]> = {
        hours: ["Age in hours", `${n0(a.totalHours)} hours`],
        minutes: ["Age in minutes", `${n0(a.totalMinutes)} minutes`],
        seconds: ["Age in seconds", `${n0(a.totalSeconds)} seconds`],
      };
      const order: TimeUnit[] = [
        unit,
        ...(["hours", "minutes", "seconds"] as TimeUnit[]).filter(
          (u) => u !== unit,
        ),
      ];
      const ymd = d.calculateAge(birth.date, asOf.date);
      const asOfLabel = `${long(asOf.date)}, ${d.clock24(asOf.seconds)}`;
      return {
        rows: [
          ...order.map((u, i) => ({
            label: values[u][0],
            value: values[u][1],
            primary: i === 0,
          })),
          { label: "Age in days", value: plural(a.totalDays, "day") },
          {
            label: "Exact age",
            value: d.ymd(ymd.years, ymd.months, ymd.days),
          },
        ],
        steps: [
          `From ${long(birth.date)}, ${d.clock24(birth.seconds)} to ${asOfLabel}`,
          `Elapsed = ${n0(a.totalSeconds)} seconds`,
          `Hours = seconds ÷ 3,600 = ${n0(a.totalHours)}; minutes = seconds ÷ 60 = ${n0(a.totalMinutes)}`,
        ],
        note: c.birthTime
          ? "Clock times are compared as local times; a daylight-saving change in between (not used in India) would shift the result by an hour."
          : "Approximate: no birth time was given, so midnight is assumed. The true value may be up to 24 hours (1,440 minutes or 86,400 seconds) less.",
      };
    },
    example: {
      dob: "2000-08-15",
      birthTime: "06:30",
      asOf: "2026-12-24T10:30",
    },
  };
}

function nextBirthdayCompute(
  n: Numbers,
  c: Choices,
  ctx: ComputeContext,
): FormulaResult {
  const { birth, asOf } = birthAndAsOf(c, ctx);
  const leap = c.leap as d.LeapBirthday;
  const next = d.nextBirthday(birth, asOf, leap);
  const gap = d.monthsAndDaysBetween(asOf, next.date);
  return {
    rows: [
      {
        label: "Days until next birthday",
        value: next.isToday
          ? "0 days: the birthday is today"
          : plural(next.daysUntil, "day"),
        primary: true,
      },
      { label: "Next birthday", value: withDay(next.date) },
      { label: "Turning", value: `${next.turning} years old` },
      {
        label: "Time left",
        value: `${plural(gap.totalMonths, "month")} ${plural(gap.days, "day")}`,
      },
      { label: "Weeks left", value: weeksAndDays(next.daysUntil) },
      { label: "Born on a", value: d.weekdayOf(birth) },
    ],
    steps: [
      `Birthday this year: ${long(d.birthdayIn(birth, asOf.year, leap))}`,
      next.date.year === asOf.year
        ? `It is on or after ${long(asOf)}, so it is the next birthday`
        : `It has already passed, so the next one is ${long(next.date)}`,
      `Days from ${long(asOf)} to ${long(next.date)} = ${n0(next.daysUntil)}`,
    ],
    note: leapNote(birth, leap),
  };
}

function birthdayCompute(
  n: Numbers,
  c: Choices,
  ctx: ComputeContext,
): FormulaResult {
  const birth = d.toDate(c.dob);
  const leap = c.leap as d.LeapBirthday;
  const past = d.compareDates(birth, ctx.today) <= 0;
  const fromYear = past
    ? d.nextBirthday(birth, ctx.today, leap).date.year
    : birth.year + 1;
  const list = d.birthdaysFrom(birth, fromYear, n.years, leap);
  const age = past ? d.calculateAge(birth, ctx.today) : null;
  return {
    rows: [
      { label: "Born on a", value: d.weekdayOf(birth), primary: true },
      { label: "Date of birth", value: long(birth) },
      {
        label: "Day of the year",
        value: `Day ${d.dayNumber(birth) - d.dayNumber({ year: birth.year, month: 1, day: 1 }) + 1} of ${d.isLeapYear(birth.year) ? 366 : 365}`,
      },
      {
        label: "Age today",
        value: age ? d.ymd(age.years, age.months, age.days) : "Not born yet",
      },
      ...(list[0]
        ? [{ label: "Next birthday", value: withDay(list[0].date) }]
        : []),
    ],
    table: {
      caption: `Birthdays from ${fromYear}`,
      headers: ["Year", "Date", "Weekday", "Age"],
      rows: list.map((b) => [
        String(b.date.year),
        long(b.date),
        b.weekday,
        String(b.age),
      ]),
    },
    note: leapNote(birth, leap),
  };
}

function zodiacCompute(n: Numbers, c: Choices): FormulaResult {
  const birth = d.toDate(c.dob);
  const sign = d.westernSign(birth.month, birth.day);
  const chinese = d.chineseZodiac(birth.year);
  const early = birth.month === 1 || (birth.month === 2 && birth.day <= 20);
  const prev = d.chineseZodiac(birth.year - 1);
  const notes = [
    "Sun-sign dates are the common tropical ranges; some sources move a boundary by one day.",
  ];
  if (d.isCusp(birth))
    notes.push(
      "This date is next to a sign boundary (a 'cusp'), so another source may give the neighbouring sign.",
    );
  notes.push(
    early
      ? `Chinese New Year falls between 21 January and 20 February, so someone born on this date may belong to the previous year's animal (${prev.element} ${prev.animal}). Check the New Year date for ${birth.year}.`
      : "The Chinese animal is matched by Gregorian year; the Chinese year actually starts at Chinese New Year (21 January – 20 February).",
  );
  return {
    rows: [
      {
        label: "Sun sign",
        value: `${sign.name} ${sign.symbol}`,
        primary: true,
      },
      { label: "Sign dates", value: d.signRange(sign) },
      { label: "Element", value: sign.element },
      {
        label: "Chinese zodiac (approx.)",
        value: `${chinese.element} ${chinese.animal}`,
      },
      { label: "Born on a", value: d.weekdayOf(birth) },
    ],
    table: {
      caption: "Western sun signs and dates used",
      headers: ["Sign", "Dates", "Element"],
      rows: [...d.WESTERN_SIGNS.slice(3), ...d.WESTERN_SIGNS.slice(0, 3)].map(
        (s) => [`${s.name} ${s.symbol}`, d.signRange(s), s.element],
      ),
    },
    note: notes.join(" "),
  };
}

function retirementCompute(
  n: Numbers,
  c: Choices,
  ctx: ComputeContext,
): FormulaResult {
  const { birth, asOf } = birthAndAsOf(c, ctx);
  const rule = c.rule as d.RetirementRule;
  const retire = d.retirementDate(birth, n.age, rule);
  const ageNow = d.calculateAge(birth, asOf);
  const future = d.compareDates(retire, asOf) >= 0;
  const gap = future
    ? d.monthsAndDaysBetween(asOf, retire)
    : d.monthsAndDaysBetween(retire, asOf);
  const gapText = d.ymd(
    Math.floor(gap.totalMonths / 12),
    gap.totalMonths % 12,
    gap.days,
  );
  const days = Math.abs(d.dayNumber(retire) - d.dayNumber(asOf));
  return {
    rows: [
      { label: "Retirement date", value: withDay(retire), primary: true },
      future
        ? { label: "Time remaining", value: gapText }
        : { label: "Retired", value: `${gapText} ago` },
      {
        label: future ? "Days remaining" : "Days since retirement",
        value: plural(days, "day"),
      },
      {
        label: "Age today",
        value: d.ymd(ageNow.years, ageNow.months, ageNow.days),
      },
      { label: "Retirement age", value: `${num(n.age, 2)} years` },
    ],
    steps: [
      `${long(birth)} + ${num(n.age, 2)} years = ${long(d.addMonths(birth, Math.round(n.age * 12)))}`,
      rule === "month-end"
        ? birth.day === 1
          ? `Born on the 1st, so retirement is on the last day of the previous month: ${long(retire)}`
          : `Retirement is on the last day of that month: ${long(retire)}`
        : `Retirement is on that birthday: ${long(retire)}`,
      `From ${asOfText(c, asOf)}: ${future ? "" : "−"}${gapText}`,
    ],
    note: "Retirement ages and rules differ by employer, government, sector and over time. Check your service rules or employment contract.",
  };
}

function ageDifferenceCompute(n: Numbers, c: Choices): FormulaResult {
  const a = d.toDate(c.dob1);
  const b = d.toDate(c.dob2);
  const nameA = c.name1 || "Person 1";
  const nameB = c.name2 || "Person 2";
  const diff = d.dateDifference(a, b);
  const cmp = d.compareDates(a, b);
  const older = cmp < 0 ? nameA : nameB;
  const younger = cmp < 0 ? nameB : nameA;
  return {
    rows: [
      {
        label: "Age difference",
        value:
          cmp === 0
            ? "No difference: same birth date"
            : d.ymd(diff.years, diff.months, diff.days),
        primary: true,
      },
      {
        label: "Who is older",
        value: cmp === 0 ? "Same age" : `${older} is older than ${younger}`,
      },
      { label: "In days", value: plural(diff.totalDays, "day") },
      { label: "In weeks", value: weeksAndDays(diff.totalDays) },
      {
        label: "In months",
        value: `${plural(diff.totalMonths, "month")} ${plural(diff.days, "day")}`,
      },
    ],
    steps: [
      `Earlier birth: ${long(diff.start)}; later birth: ${long(diff.end)}`,
      `Whole months between them = ${n0(diff.totalMonths)} = ${diff.years} years ${diff.months} months`,
      `Remaining days = ${diff.days}`,
    ],
  };
}

function historicalAgeCompute(
  n: Numbers,
  c: Choices,
  ctx: ComputeContext,
): FormulaResult {
  const birth = d.toDate(c.dob);
  const on = d.toDate(c.on);
  if (d.compareDates(on, birth) < 0)
    throw new FieldError(
      "on",
      `That date is ${plural(d.dayNumber(birth) - d.dayNumber(on), "day")} before the date of birth`,
    );
  const age = d.calculateAge(birth, on);
  const fromToday = d.dayNumber(on) - d.dayNumber(ctx.today);
  return {
    rows: [
      {
        label: "Age on that date",
        value: d.ymd(age.years, age.months, age.days),
        primary: true,
      },
      { label: "Age in years", value: `${age.years} years old` },
      { label: "Total days", value: plural(age.totalDays, "day") },
      { label: "Weekday of that date", value: d.weekdayOf(on) },
      {
        label: "Relative to today",
        value:
          fromToday === 0
            ? "Today"
            : fromToday > 0
              ? `${plural(fromToday, "day")} in the future`
              : `${plural(-fromToday, "day")} ago`,
      },
    ],
    steps: [
      `Whole months from ${long(birth)} to ${long(on)} = ${n0(age.totalMonths)}`,
      `${n0(age.totalMonths)} months = ${age.years} years ${age.months} months, plus ${plural(age.days, "day")}`,
    ],
  };
}

// ---------------------------------------------------------------- date maths

const offsetInputs: InputSpec[] = [
  {
    id: "years",
    label: "Years",
    min: 0,
    max: 5000,
    integer: true,
    default: "0",
  },
  {
    id: "months",
    label: "Months",
    min: 0,
    max: 60_000,
    integer: true,
    default: "0",
  },
  {
    id: "weeks",
    label: "Weeks",
    min: 0,
    max: 260_000,
    integer: true,
    default: "0",
  },
  {
    id: "days",
    label: "Days",
    min: 0,
    max: 1_830_000,
    integer: true,
    default: "0",
  },
];

function shiftSpec(sign: 1 | -1): FormulaSpec {
  const verb = sign === 1 ? "Add" : "Subtract";
  const op = sign === 1 ? "+" : "−";
  return single(
    sign === 1 ? "Date Addition Calculator" : "Date Subtraction Calculator",
    [
      optionalDate("start", "Start date", "Leave empty to start from today."),
      ...offsetInputs,
    ],
    (n, c, ctx) => {
      const start = dateOr(c, "start", ctx);
      const offset = {
        years: n.years,
        months: n.months,
        weeks: n.weeks,
        days: n.days,
      };
      let r: d.ShiftResult;
      try {
        r = d.shiftDate(start, offset, sign);
      } catch (e) {
        throw new FieldError("days", (e as Error).message);
      }
      const span = d.dayNumber(r.date) - d.dayNumber(start);
      const steps = [`Start: ${withDay(start)}`];
      if (offset.years || offset.months)
        steps.push(
          `${op} ${plural(offset.years, "year")} ${plural(offset.months, "month")} → ${long(r.afterMonths)}${r.clamped ? ` (day ${start.day} does not exist in that month, so the last day is used)` : ""}`,
        );
      if (offset.weeks || offset.days)
        steps.push(
          `${op} ${plural(offset.weeks, "week")} ${plural(offset.days, "day")} (${n0(offset.weeks * 7 + offset.days)} days) → ${long(r.date)}`,
        );
      return {
        rows: [
          { label: "Result date", value: withDay(r.date), primary: true },
          { label: "ISO format", value: d.toISODate(r.date) },
          {
            label: "Calendar days apart",
            value: plural(Math.abs(span), "day"),
          },
          { label: "Start date", value: withDay(start) },
        ],
        steps,
        note: r.clamped
          ? `Month-end clamping applied: ${verb.toLowerCase()}ing months to day ${start.day} landed in a shorter month, so the last day of that month was used (for example 31 January + 1 month = 28 or 29 February).`
          : undefined,
      };
    },
    sign === 1
      ? { start: "2025-01-31", months: "1", days: "10" }
      : { start: "2026-12-24", years: "1", weeks: "2" },
  );
}

const weekendInput: InputSpec = {
  id: "weekend",
  label: "Weekly off days",
  kind: "select",
  default: "sat-sun",
  options: [
    { value: "sat-sun", label: "Saturday and Sunday" },
    { value: "sun", label: "Sunday only (6-day week)" },
    { value: "fri-sat", label: "Friday and Saturday" },
  ],
};
const weekendName: Record<string, string> = {
  "sat-sun": "Saturdays and Sundays",
  sun: "Sundays",
  "fri-sat": "Fridays and Saturdays",
};
const holidaysInput: InputSpec = {
  id: "holidays",
  label: "Holidays to exclude",
  kind: "text",
  multiline: true,
  code: true,
  optional: true,
  maxLength: 8000,
  placeholder: "2026-01-26\n2026-08-15\n02/10/2026",
  hint: "One date per line or comma-separated, as YYYY-MM-DD or DD-MM-YYYY. Up to 400 dates.",
};

function holidaysFrom(c: Choices): CalendarDate[] {
  try {
    return d.parseHolidays(c.holidays ?? "");
  } catch (e) {
    throw new FieldError("holidays", (e as Error).message);
  }
}

function countWorking(
  c: Choices,
  holidays: CalendarDate[],
  primaryLabel: string,
): FormulaResult {
  const a = d.toDate(c.start);
  const b = d.toDate(c.end);
  let r: d.WorkingDays;
  try {
    r = d.workingDays(a, b, c.weekend as d.Weekend, holidays);
  } catch (e) {
    throw new FieldError("end", (e as Error).message);
  }
  const [s, e] = d.compareDates(a, b) <= 0 ? [a, b] : [b, a];
  const steps = [
    `Calendar days from ${long(s)} to ${long(e)}, both included = ${n0(r.totalDays)}`,
    `Minus ${n0(r.weekendDays)} ${weekendName[c.weekend]}`,
  ];
  if (holidays.length)
    steps.push(
      `Minus ${n0(r.holidaysExcluded.length)} holidays on working days (${n0(r.holidaysOnWeekends)} more fell on off days)`,
    );
  steps.push(`${primaryLabel} = ${n0(r.workingDays)}`);
  return {
    rows: [
      {
        label: primaryLabel,
        value: plural(r.workingDays, "day"),
        primary: true,
      },
      { label: "Calendar days", value: plural(r.totalDays, "day") },
      { label: "Weekly off days", value: plural(r.weekendDays, "day") },
      ...(holidays.length
        ? [
            {
              label: "Holidays excluded",
              value: plural(r.holidaysExcluded.length, "day"),
            },
            {
              label: "Holidays on off days",
              value: plural(r.holidaysOnWeekends, "day"),
            },
          ]
        : []),
      { label: "Working weeks (5-day)", value: num(r.workingDays / 5, 1) },
    ],
    steps,
    table:
      r.holidaysExcluded.length > 0
        ? {
            caption: "Holidays excluded",
            headers: ["Date", "Weekday"],
            rows: r.holidaysExcluded.map((h) => [long(h), d.weekdayOf(h)]),
          }
        : undefined,
    note: "Both the start and end dates are counted when they are working days.",
  };
}

// ---------------------------------------------------------------- time maths

const hmsInputs = (prefix: string, title: string): InputSpec[] => [
  {
    id: `${prefix}h`,
    label: `${title} hours`,
    min: 0,
    max: 1_000_000,
    default: "0",
  },
  {
    id: `${prefix}m`,
    label: `${title} minutes`,
    min: 0,
    max: 1_000_000,
    default: "0",
  },
  {
    id: `${prefix}s`,
    label: `${title} seconds`,
    min: 0,
    max: 1_000_000,
    default: "0",
  },
];
const hms = (n: Numbers, prefix: string) =>
  d.toSeconds(n[`${prefix}h`], n[`${prefix}m`], n[`${prefix}s`]);

const dayLabel = (offset: number) =>
  offset === 0
    ? "Same day"
    : offset === 1
      ? "Next day"
      : offset === -1
        ? "Previous day"
        : offset > 0
          ? `${offset} days later`
          : `${-offset} days earlier`;

function clockShiftMode(sign: 1 | -1): FormulaMode {
  const word = sign === 1 ? "add" : "subtract";
  return {
    id: "clock",
    label: sign === 1 ? "Add to a clock time" : "Subtract from a clock time",
    inputs: [
      { id: "time", label: "Start time", kind: "time", default: "09:00" },
      ...hmsInputs("", sign === 1 ? "Add" : "Subtract"),
    ],
    compute: (n, c) => {
      const start = d.parseClock(c.time);
      const delta = hms(n, "");
      const r = d.addToClock(start, sign * delta);
      return {
        rows: [
          {
            label: "Result time",
            value: `${d.clock12(r.seconds)} (${d.clock24(r.seconds)})`,
            primary: true,
          },
          { label: "Day", value: dayLabel(r.dayOffset) },
          { label: `Time to ${word}`, value: d.formatHms(delta, false) },
        ],
        steps: [
          `${d.clock24(start)} = ${n0(start)} seconds after midnight`,
          `${n0(start)} ${sign === 1 ? "+" : "−"} ${n0(delta)} = ${n0(start + sign * delta)} seconds`,
          r.dayOffset === 0
            ? `= ${d.clock24(r.seconds)}`
            : `${dayLabel(r.dayOffset).toLowerCase()}, at ${d.clock24(r.seconds)} (wrapping every 86,400 seconds)`,
        ],
      };
    },
    example:
      sign === 1
        ? { time: "22:30", h: "3", m: "45" }
        : { time: "01:15", h: "2", m: "30" },
  };
}

function durationMode(sign: 1 | -1): FormulaMode {
  return {
    id: "duration",
    label: sign === 1 ? "Add two durations" : "Subtract durations",
    inputs: [...hmsInputs("a", "First"), ...hmsInputs("b", "Second")],
    compute: (n) => {
      const a = hms(n, "a");
      const b = hms(n, "b");
      const total = a + sign * b;
      return {
        rows: [
          {
            label: sign === 1 ? "Total" : "Difference",
            value: d.formatHms(total, false),
            primary: true,
          },
          { label: "In days, hours and minutes", value: d.formatHms(total) },
          { label: "Decimal hours", value: `${num(total / 3600, 4)} h` },
          { label: "Total minutes", value: num(total / 60, 2) },
          { label: "Total seconds", value: n0(Math.round(total)) },
        ],
        steps: [
          `First = ${n0(a)} s, second = ${n0(b)} s`,
          `${n0(a)} ${sign === 1 ? "+" : "−"} ${n0(b)} = ${n0(total)} s`,
          `= ${d.formatHms(total, false)}`,
        ],
        note:
          total < 0
            ? "The second duration is longer than the first, so the result is negative."
            : undefined,
      };
    },
    example:
      sign === 1
        ? { ah: "2", am: "45", bh: "1", bm: "30", bs: "20" }
        : { ah: "8", am: "15", bh: "3", bm: "40" },
  };
}

// ---------------------------------------------------------------- time zones

const zoneSelect = (id: string, label: string, def: string): InputSpec => ({
  id,
  label,
  kind: "select",
  default: def,
  options: d.TIME_ZONES,
});
const zoneLabel = (zone: string) =>
  d.TIME_ZONES.find((z) => z.value === zone)?.label ?? zone;
const shortWall = (w: d.WallClock) =>
  `${d.clock12(w.seconds)}, ${d.weekdayOf(w.date).slice(0, 3)} ${long(w.date)}`;

function timeZoneCompute(
  n: Numbers,
  c: Choices,
  ctx: ComputeContext,
): FormulaResult {
  const from = c.from;
  const to = c.to;
  let ms = Math.floor(ctx.now.getTime() / 60_000) * 60_000;
  let status: d.ZonedInstant["status"] = "ok";
  if (c.when) {
    const wall = d.parseWallClock(c.when);
    ensure(
      wall.date.year >= 1900 && wall.date.year <= 2100,
      "when",
      "Choose a year between 1900 and 2100",
    );
    ({ ms, status } = d.zonedToInstant(wall, from));
  }
  const src = d.wallClockIn(from, ms);
  const dst = d.wallClockIn(to, ms);
  const fromOffset = d.offsetSeconds(from, ms);
  const toOffset = d.offsetSeconds(to, ms);
  const diff = toOffset - fromOffset;
  const diffText =
    diff === 0
      ? "Same time"
      : `${zoneLabel(to)} is ${d.formatHms(Math.abs(diff), false)} ${diff > 0 ? "ahead of" : "behind"} ${zoneLabel(from)}`;
  const notes = [];
  if (!c.when)
    notes.push("No date and time entered, so the current moment is shown.");
  if (status === "gap")
    notes.push(
      `The time entered does not exist in ${from}: clocks jumped forward for daylight saving, so it was moved forward by the gap to ${d.clock24(src.seconds)}.`,
    );
  if (status === "ambiguous")
    notes.push(
      `The time entered happens twice in ${from} because clocks went back for daylight saving; the first occurrence is used.`,
    );
  notes.push(
    "Offsets and daylight-saving rules come from your browser's built-in IANA time-zone database, so they are as current as your browser.",
  );
  const popular = [
    "Asia/Kolkata",
    "UTC",
    "Europe/London",
    "America/New_York",
    "America/Los_Angeles",
    "Asia/Dubai",
    "Asia/Singapore",
    "Australia/Sydney",
  ];
  return {
    rows: [
      { label: "Converted time", value: shortWall(dst), primary: true },
      { label: "Original time", value: shortWall(src) },
      { label: `Offset of ${from}`, value: d.formatOffset(fromOffset) },
      ...(from === to
        ? []
        : [{ label: `Offset of ${to}`, value: d.formatOffset(toOffset) }]),
      { label: "Time difference", value: diffText },
      { label: "Date change", value: d.dayShiftLabel(src.date, dst.date) },
      { label: "UTC", value: shortWall(d.wallClockIn("UTC", ms)) },
    ],
    steps: [
      `${d.clock24(src.seconds)} in ${from} (${d.formatOffset(fromOffset)}) = ${d.clock24(d.wallClockIn("UTC", ms).seconds)} UTC`,
      `UTC ${d.formatOffset(toOffset).slice(3)} = ${d.clock24(dst.seconds)} in ${to}`,
    ],
    table: {
      caption: "The same moment in other time zones",
      headers: ["Time zone", "Local time", "Offset"],
      rows: popular.map((z) => [
        zoneLabel(z),
        shortWall(d.wallClockIn(z, ms)),
        d.formatOffset(d.offsetSeconds(z, ms)),
      ]),
    },
    note: notes.join(" "),
  };
}

// ---------------------------------------------------------------- specs

const yearInput = (id = "year", label = "Year"): NumberInput => ({
  id,
  label,
  min: 1,
  max: 9999,
  integer: true,
  optional: true,
  placeholder: "2026",
  hint: "Leave empty for the current year.",
});
const weekStartInput: InputSpec = {
  id: "weekStart",
  label: "Week starts on",
  kind: "select",
  default: "mon",
  options: [
    { value: "mon", label: "Monday" },
    { value: "sun", label: "Sunday" },
  ],
};

export const datesSpecs: Record<string, FormulaSpec> = {
  // ---- Age
  "age-in-days-calculator": single(
    "Age in Days",
    [dobInput, asOfInput],
    ageInDays,
    { dob: "2000-08-15" },
  ),
  "age-in-months-calculator": single(
    "Age in Months",
    [dobInput, asOfInput],
    ageInMonths,
    { dob: "2000-08-15", asOf: "2026-12-24" },
  ),
  "age-in-hours-calculator": {
    title: "Age in Hours",
    modes: [ageInUnitMode("hours")],
  },
  "age-in-minutes-calculator": {
    title: "Age in Minutes",
    modes: [ageInUnitMode("minutes")],
  },
  "age-in-seconds-calculator": {
    title: "Age in Seconds",
    modes: [ageInUnitMode("seconds")],
    live: true,
  },
  "next-birthday-calculator": single(
    "Next Birthday Calculator",
    [dobInput, asOfInput, leapInput],
    nextBirthdayCompute,
    { dob: "2000-02-29" },
  ),
  "birthday-calculator": single(
    "Birthday Calculator",
    [
      dobInput,
      {
        id: "years",
        label: "Upcoming birthdays to list",
        min: 1,
        max: 100,
        integer: true,
        default: "10",
      },
      leapInput,
    ],
    birthdayCompute,
    { dob: "1995-06-12" },
  ),
  "zodiac-calculator": single("Zodiac Calculator", [dobInput], zodiacCompute, {
    dob: "1998-02-05",
  }),
  "retirement-age-calculator": single(
    "Retirement Age Calculator",
    [
      dobInput,
      {
        id: "age",
        label: "Retirement age",
        suffix: "years",
        min: 30,
        max: 90,
        default: "60",
        hint: "60 is common in India; some employers use 58, 62 or 65.",
      },
      {
        id: "rule",
        label: "Retire on",
        kind: "select",
        default: "birthday",
        options: [
          { value: "birthday", label: "The birthday itself" },
          {
            value: "month-end",
            label: "Last day of that month (Indian government practice)",
          },
        ],
      },
      optionalDate("asOf", "As of", "Leave empty to use today's date."),
    ],
    retirementCompute,
    { dob: "1975-08-15", age: "60" },
  ),
  "age-difference-calculator": single(
    "Age Difference Calculator",
    [
      date("dob1", "First date of birth"),
      {
        id: "name1",
        label: "First person's name",
        kind: "text",
        optional: true,
        maxLength: 40,
        placeholder: "Person 1",
      },
      date("dob2", "Second date of birth"),
      {
        id: "name2",
        label: "Second person's name",
        kind: "text",
        optional: true,
        maxLength: 40,
        placeholder: "Person 2",
      },
    ],
    ageDifferenceCompute,
    { dob1: "1990-03-15", name1: "Asha", dob2: "1994-11-02", name2: "Ravi" },
  ),
  "historical-age-calculator": single(
    "Historical Age Calculator",
    [
      dobInput,
      date("on", "Age on this date", {
        hint: "Any past or future date on or after the date of birth.",
      }),
    ],
    historicalAgeCompute,
    { dob: "1869-10-02", on: "1947-08-15" },
  ),

  // ---- Date maths
  "date-addition-calculator": shiftSpec(1),
  "date-subtraction-calculator": shiftSpec(-1),
  "days-between-dates-calculator": single(
    "Days Between Dates",
    [
      date("start", "Start date"),
      optionalDate("end", "End date", "Leave empty to use today's date."),
      {
        id: "include",
        label: "Count the end date too",
        kind: "select",
        default: "no",
        options: [
          { value: "no", label: "No (1 Jan to 2 Jan = 1 day)" },
          { value: "yes", label: "Yes (1 Jan to 2 Jan = 2 days)" },
        ],
      },
    ],
    (n, c, ctx) => {
      const a = d.toDate(c.start);
      const b = dateOr(c, "end", ctx);
      const r = d.dateDifference(a, b, { includeEndDate: c.include === "yes" });
      return {
        rows: [
          {
            label: "Days between",
            value: plural(r.totalDays, "day"),
            primary: true,
          },
          { label: "Weeks", value: weeksAndDays(r.totalDays) },
          {
            label: "Years, months and days",
            value: d.ymd(r.years, r.months, r.days),
          },
          { label: "Weekdays (Mon–Fri)", value: n0(r.weekdays) },
          { label: "Weekend days", value: n0(r.weekendDays) },
          { label: "Hours", value: n0(r.totalHours) },
        ],
        steps: [
          `From ${withDay(r.start)} to ${withDay(r.end)}`,
          r.includeEndDate
            ? `Days = ${n0(r.totalDays - 1)} + 1 (end date counted) = ${n0(r.totalDays)}`
            : `Days = end − start = ${n0(r.totalDays)}`,
        ],
        note: r.reversed
          ? "The end date is before the start date, so the dates were swapped."
          : undefined,
      };
    },
    { start: "2026-01-26", end: "2026-08-15" },
  ),
  "working-days-calculator": single(
    "Working Days Calculator",
    [date("start", "Start date"), date("end", "End date"), weekendInput],
    (n, c) => countWorking(c, [], "Working days"),
    { start: "2026-12-01", end: "2026-12-31" },
  ),
  "business-days-calculator": {
    title: "Business Days Calculator",
    modeLegend: "What do you want to find?",
    modes: [
      {
        id: "count",
        label: "Business days between dates",
        inputs: [
          date("start", "Start date"),
          date("end", "End date"),
          weekendInput,
          holidaysInput,
        ],
        compute: (n, c) => countWorking(c, holidaysFrom(c), "Business days"),
        example: {
          start: "2026-12-01",
          end: "2026-12-31",
          holidays: "2026-12-25\n2026-12-26",
        },
      },
      {
        id: "add",
        label: "Add business days to a date",
        inputs: [
          optionalDate(
            "start",
            "Start date",
            "Leave empty to start from today.",
          ),
          {
            id: "count",
            label: "Business days to add",
            min: -10_000,
            max: 10_000,
            integer: true,
            placeholder: "10",
            hint: "Use a negative number to count backwards.",
          },
          weekendInput,
          holidaysInput,
        ],
        compute: (n, c, ctx) => {
          const start = dateOr(c, "start", ctx);
          const holidays = holidaysFrom(c);
          const r = d.addBusinessDays(
            start,
            n.count,
            c.weekend as d.Weekend,
            holidays,
          );
          return {
            rows: [
              { label: "Result date", value: withDay(r.date), primary: true },
              {
                label: "Calendar days spanned",
                value: plural(r.calendarDays, "day"),
              },
              {
                label: "Off days and holidays skipped",
                value: plural(r.skipped, "day"),
              },
              { label: "Start date", value: withDay(start) },
            ],
            steps: [
              `Start from ${long(start)} (not counted)`,
              `Step ${n.count < 0 ? "back" : "forward"} one day at a time, skipping ${weekendName[c.weekend]}${holidays.length ? " and listed holidays" : ""}`,
              `After ${plural(Math.abs(n.count), "business day")}: ${long(r.date)}`,
            ],
          };
        },
        example: { start: "2026-12-24", count: "5", holidays: "2026-12-25" },
      },
    ],
  },

  // ---- Clock time
  "time-duration-calculator": {
    title: "Time Duration Calculator",
    modeLegend: "Measure between",
    modes: [
      {
        id: "clock",
        label: "Two clock times",
        inputs: [
          { id: "start", label: "Start time", kind: "time", default: "09:00" },
          { id: "end", label: "End time", kind: "time", default: "17:30" },
          {
            id: "break",
            label: "Break to subtract",
            suffix: "min",
            min: 0,
            max: 1440,
            default: "0",
          },
        ],
        compute: (n, c) => {
          const s = d.parseClock(c.start);
          const e = d.parseClock(c.end);
          const r = d.clockDuration(s, e);
          const brk = n.break * 60;
          ensure(
            brk <= r.seconds,
            "break",
            "The break is longer than the time between the two clock times",
          );
          const net = r.seconds - brk;
          return {
            rows: [
              {
                label: "Duration",
                value: d.formatHms(net, false),
                primary: true,
              },
              { label: "Decimal hours", value: `${num(net / 3600, 2)} h` },
              { label: "Total minutes", value: num(net / 60, 2) },
              {
                label: "Crosses midnight",
                value: r.overnight ? "Yes, ends the next day" : "No",
              },
            ],
            steps: [
              r.overnight
                ? `End is earlier than start, so it is the next day: (24:00 − ${d.clock24(s)}) + ${d.clock24(e)} = ${d.formatHms(r.seconds, false)}`
                : `${d.clock24(e)} − ${d.clock24(s)} = ${d.formatHms(r.seconds, false)}`,
              ...(brk
                ? [
                    `Minus ${num(n.break, 2)} min break = ${d.formatHms(net, false)}`,
                  ]
                : []),
            ],
            note:
              s === e
                ? "Start and end are the same, so the duration is 0. For a full 24-hour shift, use the date-and-time mode."
                : undefined,
          };
        },
        example: { start: "22:00", end: "06:30", break: "30" },
      },
      {
        id: "datetime",
        label: "Two dates and times",
        inputs: [
          { id: "from", label: "Start date and time", kind: "datetime" },
          { id: "to", label: "End date and time", kind: "datetime" },
        ],
        compute: (n, c) => {
          const a = d.parseWallClock(c.from);
          const b = d.parseWallClock(c.to);
          const secs = d.wallSeconds(b) - d.wallSeconds(a);
          return {
            rows: [
              {
                label: "Duration",
                value: d.formatHms(Math.abs(secs)),
                primary: true,
              },
              {
                label: "Total hours",
                value: `${num(Math.abs(secs) / 3600, 2)} h`,
              },
              { label: "Total minutes", value: n0(Math.abs(secs) / 60) },
              { label: "Total seconds", value: n0(Math.abs(secs)) },
            ],
            steps: [
              `From ${long(a.date)}, ${d.clock24(a.seconds)} to ${long(b.date)}, ${d.clock24(b.seconds)}`,
              `Whole days: ${n0(Math.floor(Math.abs(secs) / 86_400))}; remainder: ${d.formatHms(Math.abs(secs) % 86_400, false)}`,
            ],
            note: [
              secs < 0
                ? "The end is before the start, so the times were swapped."
                : "",
              "Times are local clock times; a daylight-saving change in between (not used in India) is not adjusted for.",
            ]
              .filter(Boolean)
              .join(" "),
          };
        },
        example: { from: "2026-12-24T09:00", to: "2026-12-26T17:45" },
      },
    ],
  },
  "time-addition-calculator": {
    title: "Time Addition Calculator",
    modeLegend: "Add to",
    modes: [clockShiftMode(1), durationMode(1)],
  },
  "time-subtraction-calculator": {
    title: "Time Subtraction Calculator",
    modeLegend: "Subtract from",
    modes: [clockShiftMode(-1), durationMode(-1)],
  },
  "countdown-calculator": {
    title: "Countdown Calculator",
    live: true,
    modes: [
      {
        id: "default",
        label: "Countdown",
        inputs: [
          { id: "target", label: "Count down to", kind: "datetime" },
          {
            id: "event",
            label: "Event name",
            kind: "text",
            optional: true,
            maxLength: 60,
            placeholder: "New Year",
          },
        ],
        compute: (n, c, ctx) => {
          const w = d.parseWallClock(c.target);
          // The target is a local time; build the real instant so a
          // daylight-saving change before it is accounted for.
          const t = new Date(0);
          t.setFullYear(w.date.year, w.date.month - 1, w.date.day);
          t.setHours(0, 0, w.seconds, 0);
          const secs = Math.floor((t.getTime() - ctx.now.getTime()) / 1000);
          const p = d.splitSeconds(secs);
          const name = c.event || "the target";
          const passed = secs < 0;
          return {
            rows: [
              {
                label: passed ? "Time since" : "Time remaining",
                value: `${plural(p.days, "day")} ${p.hours} h ${p.minutes} min ${p.seconds} s`,
                primary: true,
              },
              {
                label: "Status",
                value: passed
                  ? `${name} has already passed`
                  : `Counting down to ${name}`,
              },
              {
                label: "Target",
                value: `${withDay(w.date)}, ${d.clock12(w.seconds)}`,
              },
              {
                label: "Total hours",
                value: n0(Math.floor(Math.abs(secs) / 3600)),
              },
              {
                label: "Total minutes",
                value: n0(Math.floor(Math.abs(secs) / 60)),
              },
              { label: "Total seconds", value: n0(Math.abs(secs)) },
            ],
            note: "The countdown uses your device's clock and time zone and updates every second.",
          };
        },
        example: { target: "2027-01-01T00:00", event: "New Year 2027" },
      },
    ],
  },
  "week-number-calculator": {
    title: "Week Number Calculator",
    modeLegend: "Find",
    modes: [
      {
        id: "date",
        label: "Week number of a date",
        inputs: [
          optionalDate("date", "Date", "Leave empty to use today's date."),
        ],
        compute: (n, c, ctx) => {
          const day = dateOr(c, "date", ctx);
          const w = d.isoWeek(day);
          const monday = d.isoWeekStart(w.weekYear, w.week);
          return weekResult(w.weekYear, w.week, monday, day);
        },
        example: { date: "2027-01-01" },
      },
      {
        id: "week",
        label: "Dates of a week number",
        inputs: [
          {
            ...yearInput("year", "ISO week-year"),
            optional: false,
            hint: undefined,
          },
          {
            id: "week",
            label: "Week number",
            min: 1,
            max: 53,
            integer: true,
            placeholder: "1",
          },
        ],
        compute: (n) => {
          let monday: CalendarDate;
          try {
            monday = d.isoWeekStart(n.year, n.week);
          } catch (e) {
            throw new FieldError("week", (e as Error).message);
          }
          return weekResult(n.year, n.week, monday);
        },
        example: { year: "2026", week: "53" },
      },
    ],
  },
  "leap-year-calculator": single(
    "Leap Year Calculator",
    [yearInput()],
    (n, c, ctx) => {
      const year = n.year ?? ctx.today.year;
      const leap = d.isLeapYear(year);
      const prev = d.previousLeapYear(year);
      const upcoming: number[] = [];
      for (
        let y = year;
        upcoming.length < 10 && y <= 9999;
        y = d.nextLeapYear(y)
      )
        if (d.isLeapYear(y)) upcoming.push(y);
      return {
        rows: [
          {
            label: "Result",
            value: `${year} ${leap ? "is" : "is not"} a leap year`,
            primary: true,
          },
          { label: "Days in the year", value: leap ? "366" : "365" },
          { label: "Days in February", value: leap ? "29" : "28" },
          { label: "Next leap year", value: String(d.nextLeapYear(year)) },
          {
            label: "Previous leap year",
            value: prev === null ? "None (before year 1)" : String(prev),
          },
        ],
        steps: d.leapYearSteps(year),
        table: {
          caption: `Leap years from ${year}`,
          headers: ["Year", "29 February falls on"],
          rows: upcoming.map((y) => [
            String(y),
            d.weekdayOf({ year: y, month: 2, day: 29 }),
          ]),
        },
        note:
          year < 1583
            ? "The Gregorian calendar began in 1582, and countries adopted it at different times. Earlier years use the same rule extended backwards (the proleptic Gregorian calendar)."
            : undefined,
      };
    },
    { year: "1900" },
  ),
  "calendar-generator": {
    title: "Calendar Generator",
    modeLegend: "Show",
    modes: [
      {
        id: "month",
        label: "One month",
        inputs: [
          {
            id: "month",
            label: "Month",
            kind: "select",
            default: "current",
            options: [
              { value: "current", label: "Current month" },
              ...d.MONTH_NAMES.map((m, i) => ({
                value: String(i + 1),
                label: m,
              })),
            ],
          },
          yearInput(),
          weekStartInput,
        ],
        compute: (n, c, ctx) => {
          const year = n.year ?? ctx.today.year;
          const month =
            c.month === "current" ? ctx.today.month : Number(c.month);
          const ws = c.weekStart as d.WeekStart;
          const days = d.daysInMonth(year, month);
          const first = { year, month, day: 1 };
          const last = { year, month, day: days };
          const weekdays = d.workingDays(first, last, "sat-sun").workingDays;
          return {
            rows: [
              {
                label: "Month",
                value: `${d.MONTH_NAMES[month - 1]} ${year}`,
                primary: true,
              },
              { label: "Days", value: String(days) },
              { label: "Starts on", value: d.weekdayOf(first) },
              { label: "Ends on", value: d.weekdayOf(last) },
              { label: "Weekdays (Mon–Fri)", value: String(weekdays) },
              {
                label: "ISO weeks",
                value: `${d.isoWeek(first).week} to ${d.isoWeek(last).week}`,
              },
            ],
            table: {
              caption: `${d.MONTH_NAMES[month - 1]} ${year}`,
              headers: d.calendarHeaders(ws),
              rows: d.monthGrid(year, month, ws),
            },
          };
        },
        example: { month: "2", year: "2024" },
      },
      {
        id: "year",
        label: "Whole year",
        inputs: [yearInput(), weekStartInput],
        compute: (n, c, ctx) => {
          const year = n.year ?? ctx.today.year;
          const ws = c.weekStart as d.WeekStart;
          const rows: string[][] = [];
          for (let m = 1; m <= 12; m++)
            d.monthGrid(year, m, ws).forEach((week, i) =>
              rows.push([i === 0 ? d.MONTH_NAMES[m - 1] : "", ...week]),
            );
          const first = { year, month: 1, day: 1 };
          const last = { year, month: 12, day: 31 };
          return {
            rows: [
              { label: "Year", value: String(year), primary: true },
              {
                label: "Days",
                value: d.isLeapYear(year) ? "366 (leap year)" : "365",
              },
              { label: "Starts on", value: d.weekdayOf(first) },
              { label: "Ends on", value: d.weekdayOf(last) },
              { label: "ISO weeks", value: String(d.isoWeeksInYear(year)) },
            ],
            table: {
              caption: `Calendar for ${year}`,
              headers: ["Month", ...d.calendarHeaders(ws)],
              rows,
            },
          };
        },
        example: { year: "2026", weekStart: "sun" },
      },
    ],
  },
  "time-zone-converter": single(
    "Time Zone Converter",
    [
      {
        id: "when",
        label: "Date and time to convert",
        kind: "datetime",
        optional: true,
        hint: "In the 'from' time zone. Leave empty for the current time.",
      },
      zoneSelect("from", "From time zone", "Asia/Kolkata"),
      zoneSelect("to", "To time zone", "America/New_York"),
    ],
    timeZoneCompute,
    { when: "2026-12-24T18:30" },
  ),
};

function weekResult(
  weekYear: number,
  week: number,
  monday: CalendarDate,
  day?: CalendarDate,
): FormulaResult {
  const sunday = d.addDays(monday, 6);
  const days = Array.from({ length: 7 }, (_, i) => d.addDays(monday, i));
  const pad = String(week).padStart(2, "0");
  return {
    rows: [
      {
        label: "ISO week",
        value: `Week ${week} of ${weekYear}`,
        primary: true,
      },
      { label: "Week dates", value: `${long(monday)} – ${long(sunday)}` },
      {
        label: "ISO notation",
        value: day
          ? `${weekYear}-W${pad}-${d.isoWeekday(day)}`
          : `${weekYear}-W${pad}`,
      },
      ...(day
        ? [
            {
              label: "Day of the week",
              value: `${d.weekdayOf(day)} (ISO day ${d.isoWeekday(day)})`,
            },
          ]
        : []),
      {
        label: `Weeks in ${weekYear}`,
        value: String(d.isoWeeksInYear(weekYear)),
      },
    ],
    steps: day
      ? [
          `The Thursday of this week is ${long(d.addDays(monday, 3))}`,
          `ISO weeks belong to the year their Thursday falls in: ${weekYear}`,
          `Week 1 of ${weekYear} starts on ${long(d.isoWeekStart(weekYear, 1))}; (${long(monday)} − that date) ÷ 7 + 1 = ${week}`,
        ]
      : [
          `Week 1 contains 4 January; it starts on ${long(d.isoWeekStart(weekYear, 1))}`,
          `Monday of week ${week} = that date + ${(week - 1) * 7} days = ${long(monday)}`,
        ],
    table: {
      caption: `Days of ISO week ${week}, ${weekYear}`,
      headers: ["Day", "Date"],
      rows: days.map((x) => [d.weekdayOf(x), long(x)]),
    },
  };
}
