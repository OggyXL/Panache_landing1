import {
  type CalendarDate,
  formatLongDate,
  monthsAndDaysBetween,
  parseISODate,
  weekdayOf,
} from "@/lib/calendar";
import { formatINR, formatPercent, inWords } from "@/lib/money";
import { num } from "../formula/format";
import type {
  ComputeContext,
  FormulaMode,
  FormulaResult,
  FormulaSpec,
  InputSpec,
  NumberInput,
  SelectInput,
} from "../formula/types";
import { FieldError, ensure, single } from "../formula/types";
import * as e from "./logic";

/** Run `fn`, reporting any error under input `field`. */
function at<T>(field: string, fn: () => T): T {
  try {
    return fn();
  } catch (err) {
    if (err instanceof FieldError) throw err;
    throw new FieldError(field, (err as Error).message);
  }
}

const rupees = (
  id: string,
  label: string,
  extra: Partial<NumberInput> = {},
): NumberInput => ({ id, label, prefix: "₹", min: 0, ...extra });

const inr = (v: number) => formatINR(v, Number.isInteger(v) ? 0 : 2);
const inrWords = (v: number) => {
  const w = inWords(v);
  return w ? `${inr(v)} (₹${w})` : inr(v);
};

const roundSelect = (id = "round"): SelectInput => ({
  id,
  label: "Round each share up to",
  kind: "select",
  default: "0",
  options: [
    { value: "0", label: "No rounding (to the paisa)" },
    { value: "1", label: "Nearest ₹1 above" },
    { value: "5", label: "Nearest ₹5 above" },
    { value: "10", label: "Nearest ₹10 above" },
    { value: "50", label: "Nearest ₹50 above" },
    { value: "100", label: "Nearest ₹100 above" },
  ],
});

const plural = (n: number, word: string) =>
  `${num(n)} ${word}${n === 1 ? "" : "s"}`;
const date = (d: CalendarDate) => `${formatLongDate(d)} (${weekdayOf(d)})`;
const dateOf = (value: string) => parseISODate(value)!;

/* ---------- Countdowns ---------- */

function countdownResult(
  target: Date,
  targetDate: CalendarDate,
  ctx: ComputeContext,
  what: string,
  timeText: string,
): FormulaResult {
  const cd = e.countdown(ctx.now, target);
  const totalDays = cd.totalMs / 86_400_000;
  const rows: FormulaResult["rows"] = [
    {
      label: cd.past ? "Time since" : "Time left",
      value: e.formatCountdown(cd),
      primary: true,
    },
    { label: "Date", value: `${what}${date(targetDate)}${timeText}` },
    { label: "Total days", value: num(totalDays, 2) },
    {
      label: "Weeks",
      value: `${plural(Math.floor(cd.days / 7), "week")} ${plural(cd.days % 7, "day")}`,
    },
    { label: "Total hours", value: num(Math.floor(cd.totalMs / 3_600_000)) },
  ];
  const md = cd.past ? null : monthsAndDaysBetween(ctx.today, targetDate);
  if (md && md.totalMonths >= 1) {
    rows.push({
      label: "Calendar months",
      value: `${plural(md.totalMonths, "month")} ${plural(md.days, "day")} (by date)`,
    });
  }
  return {
    rows,
    note: cd.past
      ? "This date has already passed; the time since it is shown."
      : "Counts down live using your device's clock and time zone.",
  };
}

/* ---------- Bills with slabs ---------- */

interface SlabBillOptions {
  units: number;
  unitName: string;
  slabs: string;
  fixed: number;
  extraPct: number;
  extraLabel: string;
  extraOnFixed: boolean;
}

function slabBill(o: SlabBillOptions): FormulaResult {
  const slabs = at("slabs", () => e.parseSlabs(o.slabs));
  const charge = at("slabs", () => e.slabCharge(o.units, slabs));
  const base = charge.total + (o.extraOnFixed ? o.fixed : 0);
  const extra = (base * o.extraPct) / 100;
  const total = charge.total + o.fixed + extra;
  const rows: FormulaResult["rows"] = [
    { label: "Estimated bill", value: formatINR(total, 2), primary: true },
    {
      label: "Units",
      value: `${num(o.units, 3)} ${o.unitName === "unit" ? "units" : o.unitName}`,
    },
    { label: "Usage charge", value: formatINR(charge.total, 2) },
    { label: "Fixed charge", value: formatINR(o.fixed, 2) },
    { label: o.extraLabel, value: formatINR(extra, 2) },
  ];
  if (o.units > 0)
    rows.push({
      label: `Average per ${o.unitName}`,
      value: formatINR(total / o.units, 2),
    });
  return {
    rows,
    steps: [
      ...charge.lines.map(
        (l) =>
          `${num(l.from, 3)}–${num(l.to, 3)}: ${num(l.units, 3)} × ₹${num(l.rate, 4)} = ${formatINR(l.amount, 2)}`,
      ),
      `Usage charge = ${formatINR(charge.total, 2)}`,
      `${o.extraLabel} = ${o.extraPct}% of ${formatINR(base, 2)} = ${formatINR(extra, 2)}`,
      `Bill = ${formatINR(charge.total, 2)} + ${formatINR(o.fixed, 2)} + ${formatINR(extra, 2)} = ${formatINR(total, 2)}`,
    ],
    table: {
      caption: "Charge by slab",
      headers: ["Slab", "Units", "Rate (₹)", "Amount"],
      rows: charge.lines.map((l) => [
        `${num(l.from, 3)}–${num(l.to, 3)}`,
        num(l.units, 3),
        num(l.rate, 4),
        formatINR(l.amount, 2),
      ]),
    },
  };
}

const slabsInput = (def: string, unit: string, hint: string): InputSpec => ({
  id: "slabs",
  label: `Tariff slabs (₹ per ${unit})`,
  kind: "text",
  code: true,
  multiline: true,
  maxLength: 600,
  default: def,
  hint,
});

function readings(n: Record<string, number>): number {
  ensure(
    n.current >= n.previous,
    "current",
    "Current reading must be at least the previous reading",
  );
  return n.current - n.previous;
}

const readingInputs = (unit: string): NumberInput[] => [
  {
    id: "previous",
    label: "Previous reading",
    suffix: unit,
    min: 0,
    placeholder: "4520",
  },
  {
    id: "current",
    label: "Current reading",
    suffix: unit,
    min: 0,
    placeholder: "4830",
  },
];

const ELECTRIC_SLABS = "100 @ 3.5, 200 @ 5, rest @ 7";
const electricityInputs: InputSpec[] = [
  slabsInput(
    ELECTRIC_SLABS,
    "unit",
    "Sample rates only. Copy your DISCOM's slabs from your bill: “100 @ 3.5” means the first 100 units at ₹3.50; end with “rest @ rate”.",
  ),
  rupees("fixed", "Fixed / meter charge", { default: "0" }),
  {
    id: "duty",
    label: "Electricity duty",
    suffix: "%",
    min: 0,
    max: 100,
    default: "0",
    hint: "Set by your state; check your bill.",
  },
  {
    id: "dutyOn",
    label: "Duty applies to",
    kind: "select",
    default: "energy",
    options: [
      { value: "energy", label: "Energy charge only" },
      { value: "both", label: "Energy and fixed charges" },
    ],
  },
];

const electricityBill = (
  units: number,
  n: Record<string, number>,
  c: Record<string, string>,
) => ({
  ...slabBill({
    units,
    unitName: "unit",
    slabs: c.slabs,
    fixed: n.fixed,
    extraPct: n.duty,
    extraLabel: "Electricity duty",
    extraOnFixed: c.dutyOn === "both",
  }),
  note: "Tariffs, slabs, fixed charges, duty and subsidies differ by state and DISCOM and change with tariff orders; this estimate uses the rates you enter. Some DISCOMs bill the whole consumption at a higher slab's rate once you cross a limit, which this telescopic method does not model. 1 unit = 1 kWh.",
});

const WATER_SLABS = "10 @ 7, 10 @ 15, rest @ 25";
const waterInputs: InputSpec[] = [
  slabsInput(
    WATER_SLABS,
    "kL",
    "Sample rates only, per kilolitre (1 kL = 1,000 litres). For a flat rate write “@ 20”.",
  ),
  rupees("fixed", "Fixed / meter charge", { default: "0" }),
  {
    id: "sewer",
    label: "Sewerage / other surcharge",
    suffix: "%",
    min: 0,
    max: 200,
    default: "0",
    hint: "Some cities add sewerage as a percentage of the water charge.",
  },
];

const waterBill = (
  kl: number,
  n: Record<string, number>,
  c: Record<string, string>,
) => ({
  ...slabBill({
    units: kl,
    unitName: "kL",
    slabs: c.slabs,
    fixed: n.fixed,
    extraPct: n.sewer,
    extraLabel: "Surcharge",
    extraOnFixed: false,
  }),
  note: "Water tariffs vary by city, connection type and period. Use the slabs on your own bill. 1 kL = 1,000 litres = 1 cubic metre.",
});

/* ---------- Savings ---------- */

function savingsResult(
  goal: number,
  months: number,
  current: number,
  rate: number,
): FormulaResult {
  const pmt = e.savingsPerMonth(goal, months, current, rate);
  const schedule = e.savingsSchedule(months, pmt, current, rate);
  const end = schedule[schedule.length - 1];
  const deposits = pmt * months;
  const interest = end.balance - current - deposits;
  const yearly = schedule.filter(
    (r) => r.month % 12 === 0 || r.month === months,
  );
  return {
    rows: [
      { label: "Save each month", value: formatINR(pmt, 0), primary: true },
      { label: "Months", value: num(months) },
      { label: "Total you put in", value: inrWords(current + deposits) },
      { label: "Interest earned", value: inr(Math.max(0, interest)) },
      { label: "Balance at the end", value: inrWords(end.balance) },
    ],
    steps:
      rate > 0
        ? [
            `Monthly rate i = ${rate}% ÷ 12 = ${num(rate / 12, 4)}%`,
            `Current savings grow to ${inr(current * (1 + rate / 1200) ** months)}`,
            "Saving = (goal − grown savings) × i ÷ ((1 + i)ⁿ − 1)",
            `= ${formatINR(pmt, 2)} a month for ${months} months`,
          ]
        : [
            `Still needed = ${inr(goal)} − ${inr(current)} = ${inr(Math.max(0, goal - current))}`,
            `÷ ${months} months = ${formatINR(pmt, 2)} a month`,
          ],
    table: {
      caption: "Balance over time",
      headers: ["Month", "Paid in so far", "Balance"],
      rows: yearly.map((r) => [
        String(r.month),
        inr(r.deposits),
        inr(r.balance),
      ]),
    },
    breakdown: {
      title: "Where the goal comes from",
      parts: [
        { label: "Current savings", value: current },
        { label: "Monthly savings", value: deposits },
        { label: "Interest", value: Math.max(0, interest) },
      ]
        .filter((p) => p.value > 0)
        .map((p) => ({ ...p, display: inr(p.value) })),
    },
    note:
      pmt === 0
        ? "Your current savings already reach the goal at this rate."
        : rate > 0
          ? "Assumes the rate stays the same, interest compounds monthly and you save at the end of each month. Returns on market-linked investments are not guaranteed."
          : "With no interest, the goal is simply divided by the months.",
  };
}

const savingsInputs: NumberInput[] = [
  rupees("goal", "Goal amount", {
    exclusiveMin: true,
    placeholder: "5,00,000",
  }),
  rupees("current", "Already saved", { default: "0" }),
  {
    id: "rate",
    label: "Expected interest / return",
    suffix: "% a year",
    min: 0,
    max: 50,
    default: "0",
    hint: "Optional, e.g. your RD or FD rate. Leave 0 to ignore interest.",
  },
];

/* ---------- Specs ---------- */

const workDayMode: FormulaMode = {
  id: "day",
  label: "One day",
  inputs: [
    { id: "start", label: "Start time", kind: "time", default: "09:00" },
    { id: "end", label: "End time", kind: "time", default: "17:30" },
    {
      id: "break",
      label: "Unpaid break",
      suffix: "min",
      min: 0,
      max: 1439,
      default: "30",
    },
    rupees("rate", "Hourly rate", {
      optional: true,
      hint: "Optional, to work out pay.",
    }),
  ],
  compute: (n, c) => {
    const s = at("end", () => e.shift("Day", c.start, c.end, n.break));
    const rows: FormulaResult["rows"] = [
      { label: "Hours worked", value: e.hm(s.worked), primary: true },
      { label: "Decimal hours", value: num(s.worked / 60, 2) },
      {
        label: "Time at work (incl. break)",
        value: e.hm(s.worked + s.breakMinutes),
      },
    ];
    if (n.rate !== undefined)
      rows.push({
        label: "Pay",
        value: formatINR((s.worked / 60) * n.rate, 2),
      });
    return {
      rows,
      steps: [
        `${c.end} − ${c.start}${s.end <= s.start ? " (crossing midnight, +24 h)" : ""} = ${e.hm(s.worked + s.breakMinutes)}`,
        `− break ${n.break} min = ${e.hm(s.worked)} = ${num(s.worked / 60, 2)} h`,
      ],
    };
  },
  example: { start: "09:00", end: "17:30", break: "30", rate: "250" },
};

const TIMESHEET_EXAMPLE =
  "Mon 09:00-17:30 30\nTue 09:00-18:00 30\nWed 09:00-17:30 30\nThu 09:00-19:00 45\nFri 09:00-17:00 30\nSat 10:00-14:00";

const workWeekMode: FormulaMode = {
  id: "week",
  label: "Weekly timesheet",
  inputs: [
    {
      id: "sheet",
      label: "Timesheet",
      kind: "text",
      code: true,
      multiline: true,
      maxLength: 4000,
      default: TIMESHEET_EXAMPLE,
      hint: "One shift per line: label, start-end (24-hour), then break minutes, e.g. “Mon 09:00-17:30 30”. Shifts may cross midnight (22:00-06:00).",
    },
    {
      id: "daily",
      label: "Overtime after (hours per day)",
      min: 0,
      max: 24,
      optional: true,
      hint: "Optional. The Factories Act, 1948 uses 9 hours a day and 48 a week; your contract may differ.",
    },
    {
      id: "weekly",
      label: "Overtime after (hours per week)",
      min: 0,
      max: 168,
      optional: true,
    },
    rupees("rate", "Hourly rate", { optional: true }),
    {
      id: "multiplier",
      label: "Overtime pay multiplier",
      suffix: "×",
      min: 1,
      max: 5,
      default: "2",
      hint: "The Factories Act sets twice the ordinary rate for covered workers; use your employer's rule.",
    },
  ],
  compute: (n, c) => {
    const shifts = at("sheet", () => e.parseTimesheet(c.sheet));
    const total = shifts.reduce((s, x) => s + x.worked, 0);
    const ot = e.overtimeMinutes(shifts, n.daily, n.weekly);
    const rows: FormulaResult["rows"] = [
      { label: "Total hours", value: e.hm(total), primary: true },
      { label: "Decimal hours", value: num(total / 60, 2) },
      { label: "Shifts", value: String(shifts.length) },
      { label: "Average per shift", value: e.hm(total / shifts.length) },
    ];
    if (n.daily !== undefined || n.weekly !== undefined)
      rows.push(
        { label: "Regular hours", value: e.hm(total - ot) },
        { label: "Overtime hours", value: e.hm(ot) },
      );
    if (n.rate !== undefined) {
      const p = e.pay((total - ot) / 60, ot / 60, n.rate, n.multiplier);
      rows.push(
        { label: "Regular pay", value: formatINR(p.regularPay, 2) },
        { label: "Overtime pay", value: formatINR(p.overtimePay, 2) },
        { label: "Total pay", value: formatINR(p.total, 2) },
      );
    }
    return {
      rows,
      table: {
        caption: "Shifts",
        headers: ["Shift", "Start", "End", "Break", "Worked"],
        rows: shifts.map((s) => [
          s.label,
          e.clock(s.start).slice(0, 5),
          e.clock(s.end).slice(0, 5),
          `${s.breakMinutes} min`,
          e.hm(s.worked),
        ]),
      },
      note: "Overtime rules depend on your employer and the labour law that applies to you; check them before relying on the pay figure.",
    };
  },
  example: {
    sheet: TIMESHEET_EXAMPLE,
    daily: "9",
    weekly: "48",
    rate: "200",
    multiplier: "2",
  },
};

const SLEEP_NOTE =
  "For general information only, not medical advice. Sleep cycles average roughly 90 minutes but vary between people and through the night. Health bodies such as the US CDC recommend at least 7 hours a night for adults; speak to a doctor about ongoing sleep problems.";

const fallAsleep: NumberInput = {
  id: "fall",
  label: "Time to fall asleep",
  suffix: "min",
  min: 0,
  max: 120,
  default: "15",
};

function cycleTable(
  items: { cycles: number; sleep: number; time: number }[],
  head: string,
): FormulaResult["table"] {
  return {
    caption: `${head} for whole 90-minute cycles`,
    headers: [head, "Cycles", "Sleep"],
    rows: items.map((x) => [e.clock(x.time), String(x.cycles), e.hm(x.sleep)]),
  };
}

export const everydaySpecs: Record<string, FormulaSpec> = {
  "random-number-generator": single(
    "Random Number Generator",
    [
      { id: "min", label: "Minimum", default: "1", min: -1e12, max: 1e12 },
      { id: "max", label: "Maximum", default: "100", min: -1e12, max: 1e12 },
      {
        id: "count",
        label: "How many numbers",
        integer: true,
        min: 1,
        max: e.MAX_RANDOM_COUNT,
        default: "1",
      },
      {
        id: "unique",
        label: "Repeats",
        kind: "select",
        default: "no",
        options: [
          { value: "no", label: "Allow repeats" },
          { value: "yes", label: "No repeats (unique)" },
        ],
      },
      {
        id: "decimals",
        label: "Decimal places",
        integer: true,
        min: 0,
        max: 6,
        default: "0",
        hint: "0 for whole numbers.",
      },
      {
        id: "sort",
        label: "Order",
        kind: "select",
        default: "drawn",
        options: [
          { value: "drawn", label: "As drawn" },
          { value: "asc", label: "Smallest first" },
          { value: "desc", label: "Largest first" },
        ],
      },
    ],
    (n, c, ctx) => {
      ensure(n.max >= n.min, "max", "Maximum must be at least the minimum");
      const values = at("count", () =>
        e.randomNumbers(
          {
            min: n.min,
            max: n.max,
            count: n.count,
            unique: c.unique === "yes",
            decimals: n.decimals,
          },
          ctx.random,
        ),
      );
      if (c.sort === "asc") values.sort((a, b) => a - b);
      if (c.sort === "desc") values.sort((a, b) => b - a);
      const fmt = (v: number) => num(v, n.decimals);
      const sum = values.reduce((s, v) => s + v, 0);
      return {
        rows: [
          {
            label: values.length === 1 ? "Your number" : "Your numbers",
            value: values.map(fmt).join(", "),
            primary: true,
          },
          { label: "Count", value: num(values.length) },
          { label: "Sum", value: num(sum, n.decimals) },
          { label: "Smallest", value: fmt(Math.min(...values)) },
          { label: "Largest", value: fmt(Math.max(...values)) },
        ],
        note: "Each press gives new numbers from your browser's cryptographic random source; results cannot be reproduced. Every value in the range is equally likely.",
      };
    },
    {
      min: "1",
      max: "100",
      count: "5",
      unique: "yes",
      decimals: "0",
      sort: "drawn",
    },
  ),

  "dice-roller": single(
    "Dice Roller",
    [
      {
        id: "dice",
        label: "Number of dice",
        integer: true,
        min: 1,
        max: e.MAX_DICE,
        default: "2",
      },
      {
        id: "sides",
        label: "Dice type",
        kind: "select",
        default: "6",
        options: [
          ...[4, 6, 8, 10, 12, 20, 100].map((s) => ({
            value: String(s),
            label: `d${s} (${s} sides)`,
          })),
          { value: "custom", label: "Custom number of sides" },
        ],
      },
      {
        id: "custom",
        label: "Custom sides",
        integer: true,
        min: 2,
        max: e.MAX_SIDES,
        optional: true,
        hint: "Only used with “Custom number of sides”.",
      },
      {
        id: "modifier",
        label: "Add to total (modifier)",
        integer: true,
        min: -1000,
        max: 1000,
        default: "0",
      },
    ],
    (n, c, ctx) => {
      ensure(
        c.sides !== "custom" || n.custom !== undefined,
        "custom",
        "Enter the number of sides",
      );
      const sides = c.sides === "custom" ? n.custom : Number(c.sides);
      const rolls = at("dice", () => e.rollDice(n.dice, sides, ctx.random));
      const sum = rolls.reduce((s, r) => s + r, 0);
      const mod = n.modifier;
      const notation = `${n.dice}d${sides}${mod ? (mod > 0 ? `+${mod}` : mod) : ""}`;
      const counts = new Map<number, number>();
      for (const r of rolls) counts.set(r, (counts.get(r) ?? 0) + 1);
      return {
        rows: [
          { label: "Total", value: num(sum + mod), primary: true },
          { label: "Rolls", value: rolls.join(", ") },
          { label: "Roll", value: notation },
          {
            label: "Possible range",
            value: `${num(n.dice + mod)} to ${num(n.dice * sides + mod)}`,
          },
          {
            label: "Average expected",
            value: num((n.dice * (sides + 1)) / 2 + mod, 2),
          },
        ],
        table:
          sides <= 20
            ? {
                caption: "How often each face came up",
                headers: ["Face", "Times"],
                rows: Array.from({ length: sides }, (_, i) => [
                  String(i + 1),
                  String(counts.get(i + 1) ?? 0),
                ]),
              }
            : undefined,
        note: "Rolled with your browser's cryptographic random source: every face is equally likely and each roll is new.",
      };
    },
    { dice: "2", sides: "6", modifier: "0" },
  ),

  "anniversary-calculator": single(
    "Anniversary Calculator",
    [
      { id: "start", label: "Wedding or start date", kind: "date" },
      {
        id: "kind",
        label: "Anniversary of",
        kind: "select",
        default: "wedding",
        options: [
          { value: "wedding", label: "Wedding" },
          { value: "other", label: "Something else (work, relationship…)" },
        ],
      },
      {
        id: "asOf",
        label: "As of",
        kind: "date",
        optional: true,
        hint: "Leave empty for today.",
      },
    ],
    (_, c, ctx) => {
      const start = dateOf(c.start);
      const today = c.asOf ? dateOf(c.asOf) : ctx.today;
      const a = at("start", () => e.anniversary(start, today));
      const gift = (k: number) =>
        c.kind === "wedding" ? (e.ANNIVERSARY_GIFTS[k] ?? "—") : "";
      const rows: FormulaResult["rows"] = [
        {
          label: a.isToday ? "Anniversary today" : "Next anniversary",
          value: `${e.ordinal(a.nextNumber)} on ${date(a.next)}`,
          primary: true,
        },
        {
          label: "Days to go",
          value: a.isToday ? "Today!" : num(a.daysToNext),
        },
        { label: "Years completed", value: num(a.yearsCompleted) },
        {
          label: "Since the last anniversary",
          value: `${a.sinceLast.months} months ${a.sinceLast.days} days`,
        },
        { label: "Total days", value: num(a.totalDays) },
      ];
      if (c.kind === "wedding" && e.ANNIVERSARY_GIFTS[a.nextNumber])
        rows.push({
          label: "Traditional gift theme",
          value: e.ANNIVERSARY_GIFTS[a.nextNumber],
        });
      const upcoming = Array.from({ length: 5 }, (_, i) => a.nextNumber + i);
      return {
        rows,
        table: {
          caption: "Upcoming anniversaries",
          headers:
            c.kind === "wedding"
              ? ["Anniversary", "Date", "Traditional gift"]
              : ["Anniversary", "Date"],
          rows: upcoming.map((k) => {
            const row = [e.ordinal(k), date(e.anniversaryDate(start, k))];
            return c.kind === "wedding" ? [...row, gift(k)] : row;
          }),
        },
        note:
          (start.month === 2 && start.day === 29
            ? "A 29 February date is counted on 28 February in non-leap years. "
            : "") +
          (c.kind === "wedding"
            ? "Gift themes follow the common traditional (Western) list; only widely agreed years are shown, as other years differ between lists."
            : ""),
      };
    },
    { start: "2001-08-15", kind: "wedding" },
  ),

  "wedding-countdown": {
    title: "Wedding Countdown",
    live: true,
    modes: [
      {
        id: "default",
        label: "Wedding Countdown",
        inputs: [
          { id: "date", label: "Wedding date", kind: "date" },
          {
            id: "time",
            label: "Muhurat / ceremony time",
            kind: "time",
            optional: true,
            hint: "Optional; midnight at the start of the day if left empty.",
          },
        ],
        compute: (_, c, ctx) => {
          const time = c.time ?? "00:00";
          const target = e.parseLocalDateTime(`${c.date}T${time}`);
          return countdownResult(
            target,
            dateOf(c.date),
            ctx,
            "",
            c.time ? ` at ${e.clock(e.minutesOf(time))}` : "",
          );
        },
        example: { date: "2027-02-14", time: "19:30" },
      },
    ],
  },

  "event-countdown": {
    title: "Event Countdown",
    live: true,
    modes: [
      {
        id: "default",
        label: "Event Countdown",
        inputs: [
          {
            id: "name",
            label: "Event name",
            kind: "text",
            optional: true,
            maxLength: 80,
            placeholder: "Diwali, exam, trip…",
          },
          { id: "when", label: "Event date and time", kind: "datetime" },
        ],
        compute: (_, c, ctx) => {
          const target = e.parseLocalDateTime(c.when);
          const [d, t] = c.when.split("T");
          return countdownResult(
            target,
            dateOf(d),
            ctx,
            c.name ? `${c.name.slice(0, 80)}: ` : "",
            ` at ${e.clock(e.minutesOf(t))}`,
          );
        },
        example: { name: "New Year", when: "2027-01-01T00:00" },
      },
    ],
  },

  "work-hours-calculator": {
    title: "Work Hours Calculator",
    modeLegend: "Calculate",
    modes: [workDayMode, workWeekMode],
  },

  "sleep-duration-calculator": {
    title: "Sleep Duration Calculator",
    modeLegend: "Find",
    modes: [
      {
        id: "duration",
        label: "Hours slept",
        inputs: [
          { id: "bed", label: "Bedtime", kind: "time", default: "23:00" },
          { id: "wake", label: "Wake-up time", kind: "time", default: "06:30" },
          {
            ...fallAsleep,
            default: "0",
            hint: "Optional: subtract the time it took to fall asleep.",
          },
        ],
        compute: (n, c) => {
          const span = e.spanMinutes(e.minutesOf(c.bed), e.minutesOf(c.wake));
          ensure(span > n.fall, "fall", "That is longer than the time in bed");
          const slept = span - n.fall;
          return {
            rows: [
              { label: "Sleep duration", value: e.hm(slept), primary: true },
              { label: "Decimal hours", value: num(slept / 60, 2) },
              {
                label: "About this many 90-min cycles",
                value: num(slept / 90, 1),
              },
              { label: "Time in bed", value: e.hm(span) },
            ],
            steps: [
              `${c.wake} − ${c.bed}${e.minutesOf(c.wake) <= e.minutesOf(c.bed) ? " (+24 h, past midnight)" : ""} = ${e.hm(span)}`,
              ...(n.fall
                ? [`− ${n.fall} min to fall asleep = ${e.hm(slept)}`]
                : []),
            ],
            note: SLEEP_NOTE,
          };
        },
        example: { bed: "23:00", wake: "06:30", fall: "0" },
      },
      {
        id: "bedtime",
        label: "When to go to bed",
        inputs: [
          {
            id: "wake",
            label: "I want to wake at",
            kind: "time",
            default: "06:30",
          },
          fallAsleep,
        ],
        compute: (n, c) => {
          const items = e.bedtimesFor(
            e.minutesOf(c.wake),
            n.fall,
            [6, 5, 4, 3],
          );
          return {
            rows: [
              {
                label: "Suggested bedtime (5 cycles, 7 h 30 min)",
                value: e.clock(items[1].time),
                primary: true,
              },
              { label: "For 6 cycles (9 h)", value: e.clock(items[0].time) },
              { label: "For 4 cycles (6 h)", value: e.clock(items[2].time) },
            ],
            table: cycleTable(items, "Go to bed at"),
            note: SLEEP_NOTE,
          };
        },
        example: { wake: "06:30", fall: "15" },
      },
      {
        id: "wake",
        label: "When to wake up",
        inputs: [
          {
            id: "bed",
            label: "I'm going to bed at",
            kind: "time",
            default: "23:00",
          },
          fallAsleep,
        ],
        compute: (n, c) => {
          const items = e.wakeTimesFor(e.minutesOf(c.bed), n.fall, [4, 5, 6]);
          return {
            rows: [
              {
                label: "Suggested wake-up (5 cycles, 7 h 30 min)",
                value: e.clock(items[1].time),
                primary: true,
              },
              { label: "After 4 cycles (6 h)", value: e.clock(items[0].time) },
              { label: "After 6 cycles (9 h)", value: e.clock(items[2].time) },
            ],
            table: cycleTable(items, "Wake at"),
            note: SLEEP_NOTE,
          };
        },
        example: { bed: "23:00", fall: "15" },
      },
    ],
  },

  "tip-calculator": single(
    "Tip Calculator",
    [
      rupees("bill", "Bill amount", {
        exclusiveMin: true,
        placeholder: "1,850",
      }),
      {
        id: "pct",
        label: "Tip",
        suffix: "%",
        min: 0,
        max: 100,
        default: "10",
      },
      {
        id: "people",
        label: "Split between",
        suffix: "people",
        integer: true,
        min: 1,
        max: 100,
        default: "1",
      },
      roundSelect(),
    ],
    (n, c) => {
      const t = e.tip(n.bill, n.pct, n.people, Number(c.round));
      const rows: FormulaResult["rows"] = [
        { label: "Tip", value: formatINR(t.tip, 2), primary: true },
        { label: "Total with tip", value: formatINR(t.total, 2) },
      ];
      if (n.people > 1 || c.round !== "0")
        rows.push({
          label: n.people > 1 ? "Each person pays" : "You pay",
          value: formatINR(t.perPersonRounded, 2),
        });
      if (c.round !== "0")
        rows.push({
          label: "Actual tip after rounding",
          value: `${formatINR(t.effectiveTip, 2)} (${formatPercent(t.effectiveTipPct)})`,
        });
      return {
        rows,
        steps: [
          `Tip = ${formatINR(n.bill, 2)} × ${n.pct}% = ${formatINR(t.tip, 2)}`,
          `Total = ${formatINR(n.bill, 2)} + ${formatINR(t.tip, 2)} = ${formatINR(t.total, 2)}`,
          ...(n.people > 1
            ? [
                `Per person = ${formatINR(t.total, 2)} ÷ ${n.people} = ${formatINR(t.perPerson, 2)}`,
              ]
            : []),
        ],
        table: {
          caption: "Other tip percentages",
          headers: ["Tip %", "Tip", "Total"],
          rows: [5, 10, 12, 15, 20].map((p) => {
            const x = e.tip(n.bill, p, 1);
            return [`${p}%`, formatINR(x.tip, 2), formatINR(x.total, 2)];
          }),
        },
        note: "In India tipping is voluntary. Under the CCPA guidelines of July 2022, restaurants may not add a service charge to the bill automatically or by default; check the bill before adding a tip.",
      };
    },
    { bill: "1850", pct: "10", people: "1", round: "0" },
  ),

  "split-bill-calculator": single(
    "Split Bill Calculator",
    [
      rupees("bill", "Bill amount (before tax and tip)", {
        exclusiveMin: true,
        placeholder: "3,400",
      }),
      {
        id: "people",
        label: "Number of people",
        integer: true,
        min: 1,
        max: 500,
        default: "4",
      },
      {
        id: "tax",
        label: "Tax / GST to add",
        suffix: "%",
        min: 0,
        max: 100,
        default: "0",
        hint: "Leave 0 if the bill already includes tax.",
      },
      { id: "tip", label: "Tip", suffix: "%", min: 0, max: 100, default: "0" },
      {
        id: "tipOn",
        label: "Tip on",
        kind: "select",
        default: "pre",
        options: [
          { value: "pre", label: "Amount before tax" },
          { value: "total", label: "Amount including tax" },
        ],
      },
      roundSelect(),
    ],
    (n, c) => {
      const s = e.splitBill(
        n.bill,
        n.people,
        n.tax,
        n.tip,
        c.tipOn === "total",
        Number(c.round),
      );
      const rows: FormulaResult["rows"] = [
        {
          label: "Each person pays",
          value: formatINR(s.perPersonRounded, 2),
          primary: true,
        },
        { label: "Total bill", value: formatINR(s.total, 2) },
        { label: "Tax", value: formatINR(s.tax, 2) },
        { label: "Tip", value: formatINR(s.tip, 2) },
        {
          label: "Exact share",
          value: formatINR(s.perPerson, 4).replace(/0{1,2}$/, ""),
        },
        { label: "Collected", value: formatINR(s.collected, 2) },
      ];
      if (s.extra > 0)
        rows.push({
          label: "Extra collected (rounding)",
          value: formatINR(s.extra, 2),
        });
      return {
        rows,
        steps: [
          `Tax = ${formatINR(n.bill, 2)} × ${n.tax}% = ${formatINR(s.tax, 2)}`,
          `Tip = ${formatINR(c.tipOn === "total" ? n.bill + s.tax : n.bill, 2)} × ${n.tip}% = ${formatINR(s.tip, 2)}`,
          `Total = ${formatINR(s.total, 2)}; ÷ ${n.people} = ${formatINR(s.perPerson, 2)} each`,
          ...(c.round !== "0"
            ? [
                `Rounded up to the next ₹${c.round}: ${formatINR(s.perPersonRounded, 2)}`,
              ]
            : []),
        ],
        note:
          s.extra > 0
            ? "Rounding up leaves a little extra, which can go to the tip or the person who paid."
            : "Shares are rounded up to the paisa, so the total collected is never short.",
      };
    },
    {
      bill: "3400",
      people: "4",
      tax: "5",
      tip: "10",
      tipOn: "pre",
      round: "10",
    },
  ),

  "electricity-bill-calculator": {
    title: "Electricity Bill Calculator",
    modeLegend: "Usage from",
    modes: [
      {
        id: "units",
        label: "Units (kWh)",
        inputs: [
          {
            id: "units",
            label: "Units consumed",
            suffix: "kWh",
            min: 0,
            max: 1e7,
            placeholder: "310",
          },
          ...electricityInputs,
        ],
        compute: (n, c) => electricityBill(n.units, n, c),
        example: {
          units: "310",
          slabs: ELECTRIC_SLABS,
          fixed: "50",
          duty: "5",
          dutyOn: "energy",
        },
      },
      {
        id: "readings",
        label: "Meter readings",
        inputs: [...readingInputs("kWh"), ...electricityInputs],
        compute: (n, c) => electricityBill(readings(n), n, c),
        example: {
          previous: "4520",
          current: "4830",
          slabs: ELECTRIC_SLABS,
          fixed: "50",
          duty: "5",
          dutyOn: "energy",
        },
      },
    ],
  },

  "water-bill-calculator": {
    title: "Water Bill Calculator",
    modeLegend: "Usage from",
    modes: [
      {
        id: "usage",
        label: "Water used",
        inputs: [
          {
            id: "used",
            label: "Water used",
            min: 0,
            max: 1e9,
            placeholder: "25",
          },
          {
            id: "unit",
            label: "Unit",
            kind: "select",
            default: "kl",
            options: [
              { value: "kl", label: "Kilolitres (kL)" },
              { value: "l", label: "Litres" },
            ],
          },
          ...waterInputs,
        ],
        compute: (n, c) =>
          waterBill(c.unit === "l" ? n.used / 1000 : n.used, n, c),
        example: {
          used: "25",
          unit: "kl",
          slabs: WATER_SLABS,
          fixed: "60",
          sewer: "0",
        },
      },
      {
        id: "readings",
        label: "Meter readings (kL)",
        inputs: [...readingInputs("kL"), ...waterInputs],
        compute: (n, c) => waterBill(readings(n), n, c),
        example: {
          previous: "1200",
          current: "1225",
          slabs: WATER_SLABS,
          fixed: "60",
          sewer: "20",
        },
      },
    ],
  },

  "savings-goal-calculator": {
    title: "Savings Goal Calculator",
    modeLegend: "Deadline as",
    modes: [
      {
        id: "months",
        label: "Number of months",
        inputs: [
          ...savingsInputs,
          {
            id: "months",
            label: "Time to reach it",
            suffix: "months",
            integer: true,
            min: 1,
            max: 600,
            placeholder: "24",
          },
        ],
        compute: (n) => savingsResult(n.goal, n.months, n.current, n.rate),
        example: { goal: "500000", current: "50000", rate: "7", months: "24" },
      },
      {
        id: "date",
        label: "Target date",
        inputs: [
          ...savingsInputs,
          { id: "target", label: "Reach the goal by", kind: "date" },
        ],
        compute: (n, c, ctx) => {
          const months = at("target", () =>
            e.monthsUntil(ctx.today, dateOf(c.target)),
          );
          ensure(months <= 600, "target", "Choose a date within 50 years");
          return savingsResult(n.goal, months, n.current, n.rate);
        },
        example: {
          goal: "300000",
          current: "0",
          rate: "0",
          target: "2028-12-24",
        },
      },
    ],
  },

  "percentage-split-calculator": single(
    "Percentage Split Calculator",
    [
      {
        id: "amount",
        label: "Amount to split",
        min: 0,
        max: 1e13,
        placeholder: "50,000",
      },
      {
        id: "shares",
        label: "Shares",
        kind: "text",
        multiline: true,
        maxLength: 2000,
        placeholder: "Rent 40, Food 25, Savings 35",
        hint: "A name (optional) and a number for each part, separated by commas or new lines.",
      },
      {
        id: "by",
        label: "Numbers are",
        kind: "select",
        default: "percent",
        options: [
          { value: "percent", label: "Percentages (must total 100)" },
          { value: "weights", label: "Weights or ratios (any total)" },
        ],
      },
      {
        id: "decimals",
        label: "Round parts to",
        kind: "select",
        default: "2",
        options: [
          { value: "2", label: "2 decimals (paise)" },
          { value: "0", label: "Whole numbers" },
        ],
      },
    ],
    (n, c) => {
      const shares = at("shares", () => e.parseShares(c.shares));
      const total = shares.reduce((s, x) => s + x.weight, 0);
      if (c.by === "percent")
        ensure(
          Math.abs(total - 100) < 1e-9,
          "shares",
          `Percentages add up to ${num(total, 4)}, not 100. Fix them or choose “Weights”.`,
        );
      const decimals = Number(c.decimals);
      const parts = at("shares", () =>
        e.largestRemainder(
          n.amount,
          shares.map((s) => s.weight),
          decimals,
        ),
      );
      const fmt = (v: number) => num(v, decimals);
      return {
        rows: [
          {
            label: "Parts",
            value: parts
              .slice(0, 6)
              .map((p, i) => `${shares[i].label}: ${fmt(p)}`)
              .join(" · ")
              .concat(parts.length > 6 ? " …" : ""),
            primary: true,
          },
          {
            label: "Total of parts",
            value: fmt(parts.reduce((s, p) => s + p, 0)),
          },
          { label: "Number of parts", value: String(parts.length) },
        ],
        table: {
          caption: "Split",
          headers: ["Part", "Share", "Exact", "Rounded"],
          rows: shares.map((s, i) => [
            s.label,
            formatPercent((s.weight / total) * 100, 4),
            num((n.amount * s.weight) / total, 6),
            fmt(parts[i]),
          ]),
        },
        breakdown: {
          title: "Split",
          parts: shares
            .map((s, i) => ({
              label: s.label,
              value: parts[i],
              display: fmt(parts[i]),
            }))
            .filter((p) => p.value > 0),
        },
        note: "Rounded with the largest-remainder method: each part is rounded down, then the leftover paise (or rupees) go to the parts with the largest remainders, so the parts add up exactly to the amount.",
      };
    },
    {
      amount: "50000",
      shares: "Rent 40, Food 25, Savings 35",
      by: "percent",
      decimals: "2",
    },
  ),
};
