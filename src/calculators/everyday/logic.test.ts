import { describe, expect, it } from "vitest";
import { testContext } from "../formula/check-specs";
import * as e from "./logic";

const always = (v: number) => () => v;
const D = (year: number, month: number, day: number) => ({ year, month, day });

describe("random numbers", () => {
  it("maps the random source onto the range", () => {
    expect(e.randomInt(1, 6, always(0))).toBe(1);
    expect(e.randomInt(1, 6, always(0.5))).toBe(4);
    expect(e.randomInt(1, 6, always(0.9999999))).toBe(6);
  });

  it("generates numbers in range", () => {
    const { random } = testContext();
    const values = e.randomNumbers(
      { min: -5, max: 5, count: 500, unique: false, decimals: 0 },
      random,
    );
    expect(values).toHaveLength(500);
    expect(values.every((v) => Number.isInteger(v) && v >= -5 && v <= 5)).toBe(
      true,
    );
    // With 500 draws over 11 values, every value should appear.
    expect(new Set(values).size).toBe(11);
  });

  it("draws unique numbers", () => {
    const { random } = testContext();
    const perm = e.randomNumbers(
      { min: 1, max: 5, count: 5, unique: true, decimals: 0 },
      random,
    );
    expect([...perm].sort()).toEqual([1, 2, 3, 4, 5]);
    const big = e.randomNumbers(
      { min: 1, max: 1e9, count: 1000, unique: true, decimals: 0 },
      random,
    );
    expect(new Set(big).size).toBe(1000);
  });

  it("supports decimals on a grid", () => {
    const { random } = testContext();
    const all = e.randomNumbers(
      { min: 0, max: 1, count: 11, unique: true, decimals: 1 },
      random,
    );
    expect([...all].sort((a, b) => a - b)).toEqual([
      0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1,
    ]);
  });

  it("validates", () => {
    const r = always(0);
    const base = { min: 1, max: 10, count: 1, unique: false, decimals: 0 };
    expect(() => e.randomNumbers({ ...base, max: 0 }, r)).toThrow("Maximum");
    expect(() => e.randomNumbers({ ...base, count: 1001 }, r)).toThrow(
      "1 to 1000",
    );
    expect(() => e.randomNumbers({ ...base, count: 0 }, r)).toThrow();
    expect(() =>
      e.randomNumbers({ ...base, count: 11, unique: true }, r),
    ).toThrow("Only 10 different numbers");
    expect(() => e.randomNumbers({ ...base, min: 0.2, max: 0.8 }, r)).toThrow(
      "No numbers",
    );
    expect(e.randomNumbers({ ...base, min: 7, max: 7 }, r)).toEqual([7]);
  });
});

describe("dice", () => {
  it("rolls within the faces", () => {
    expect(e.rollDice(3, 6, always(0))).toEqual([1, 1, 1]);
    expect(e.rollDice(2, 20, always(0.5))).toEqual([11, 11]);
    const { random } = testContext();
    const rolls = e.rollDice(100, 4, random);
    expect(rolls.every((r) => r >= 1 && r <= 4)).toBe(true);
  });

  it("limits dice and sides", () => {
    expect(() => e.rollDice(0, 6, always(0))).toThrow();
    expect(() => e.rollDice(101, 6, always(0))).toThrow("1 to 100");
    expect(() => e.rollDice(1, 1, always(0))).toThrow("2 to 1000");
  });
});

describe("anniversaries", () => {
  it("finds the next anniversary", () => {
    const a = e.anniversary(D(2001, 8, 15), D(2026, 12, 24));
    expect(a.yearsCompleted).toBe(25);
    expect(a.nextNumber).toBe(26);
    expect(a.next).toEqual(D(2027, 8, 15));
    // 8 days to 1 Jan, 212 days to 1 Aug, 14 more to 15 Aug
    expect(a.daysToNext).toBe(234);
    expect(a.sinceLast).toEqual({ months: 4, days: 9 });
    expect(a.totalDays).toBe(9262);
    expect(a.isToday).toBe(false);
  });

  it("handles 29 February", () => {
    const start = D(2000, 2, 29);
    expect(e.anniversaryDate(start, 27)).toEqual(D(2027, 2, 28));
    expect(e.anniversaryDate(start, 28)).toEqual(D(2028, 2, 29));
    const today = e.anniversary(start, D(2027, 2, 28));
    expect(today.isToday).toBe(true);
    expect(today.nextNumber).toBe(27);
    expect(today.daysToNext).toBe(0);
    const before = e.anniversary(start, D(2027, 2, 27));
    expect(before.yearsCompleted).toBe(26);
    expect(before.daysToNext).toBe(1);
  });

  it("handles the start day and the future", () => {
    const a = e.anniversary(D(2024, 3, 1), D(2024, 3, 1));
    expect(a.yearsCompleted).toBe(0);
    expect(a.nextNumber).toBe(1);
    expect(a.daysToNext).toBe(365);
    expect(() => e.anniversary(D(2030, 1, 1), D(2026, 1, 1))).toThrow("future");
  });

  it("writes ordinals and knows gift themes", () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 101, 111].map(e.ordinal)).toEqual([
      "1st",
      "2nd",
      "3rd",
      "4th",
      "11th",
      "12th",
      "13th",
      "21st",
      "22nd",
      "101st",
      "111th",
    ]);
    expect(e.ANNIVERSARY_GIFTS[25]).toBe("Silver");
    expect(e.ANNIVERSARY_GIFTS[50]).toBe("Gold");
    expect(e.ANNIVERSARY_GIFTS[7]).toBeUndefined();
  });
});

describe("countdowns", () => {
  it("counts down and up", () => {
    const now = e.parseLocalDateTime("2026-12-24T10:30");
    const cd = e.countdown(now, e.parseLocalDateTime("2027-01-01T00:00"));
    expect(cd).toMatchObject({
      past: false,
      days: 7,
      hours: 13,
      minutes: 30,
      seconds: 0,
    });
    expect(e.formatCountdown(cd)).toBe("7 days 13 h 30 min 0 s");
    const past = e.countdown(now, e.parseLocalDateTime("2026-12-24T10:00"));
    expect(past.past).toBe(true);
    expect(past.minutes).toBe(30);
    expect(e.formatCountdown({ ...past, days: 1 })).toMatch(/^1 day /);
  });

  it("parses local date-times", () => {
    const d = e.parseLocalDateTime("2028-02-29T23:59");
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2028, 1, 29]);
    expect([d.getHours(), d.getMinutes()]).toEqual([23, 59]);
    expect(() => e.parseLocalDateTime("2028-02-29")).toThrow();
  });
});

describe("times of day", () => {
  it("parses and prints times", () => {
    expect(e.minutesOf("09:30")).toBe(570);
    expect(e.minutesOf("0:05")).toBe(5);
    expect(() => e.minutesOf("24:00")).toThrow("24-hour");
    expect(() => e.minutesOf("9.30")).toThrow();
    expect(e.clock(570)).toBe("09:30 (9:30 AM)");
    expect(e.clock(-30)).toBe("23:30 (11:30 PM)");
    expect(e.clock(0)).toBe("00:00 (12:00 AM)");
    expect(e.clock(720)).toBe("12:00 (12:00 PM)");
    expect(e.clock(1845)).toBe("06:45 (6:45 AM)");
    expect(e.hm(450)).toBe("7 h 30 min");
    expect(e.hm(45)).toBe("45 min");
    expect(e.hm(120)).toBe("2 h");
    expect(e.spanMinutes(1320, 360)).toBe(480); // 22:00 → 06:00
    expect(e.spanMinutes(540, 1020)).toBe(480);
  });
});

describe("work hours", () => {
  it("computes a shift", () => {
    expect(e.shift("Mon", "09:00", "17:30", 30).worked).toBe(480);
    expect(e.shift("Night", "22:00", "06:00", 30).worked).toBe(450);
    expect(() => e.shift("x", "09:00", "09:00")).toThrow("same");
    expect(() => e.shift("x", "09:00", "10:00", 60)).toThrow("break");
  });

  const SHEET =
    "Mon 09:00-17:30 30\nTue 09:00-18:00 30\nWed 09:00-17:30 30\nThu 09:00-19:00 45\nFri 09:00-17:00 30\nSat 10:00-14:00";

  it("parses a timesheet", () => {
    const shifts = e.parseTimesheet(SHEET);
    expect(shifts.map((s) => s.label)).toEqual([
      "Mon",
      "Tue",
      "Wed",
      "Thu",
      "Fri",
      "Sat",
    ]);
    // 8 + 8.5 + 8 + 9.25 + 7.5 + 4 = 45.25 h
    expect(shifts.reduce((s, x) => s + x.worked, 0)).toBe(2715);
    const loose = e.parseTimesheet(
      "# comment\n\n09:00 - 13:00\nSunday 9:00 to 11:30 15 min",
    );
    expect(loose.map((s) => [s.label, s.worked])).toEqual([
      ["Line 1", 240],
      ["Sunday", 135],
    ]);
  });

  it("reports bad lines", () => {
    expect(() => e.parseTimesheet("Mon 9-5")).toThrow("Line 1");
    expect(() => e.parseTimesheet("Mon 09:00-25:00")).toThrow("Line 1");
    expect(() => e.parseTimesheet("")).toThrow("at least one");
    expect(() => e.parseTimesheet("09:00-10:00\n".repeat(63))).toThrow("62");
  });

  it("splits overtime and pay", () => {
    const shifts = e.parseTimesheet(SHEET);
    expect(e.overtimeMinutes(shifts)).toBe(0);
    expect(e.overtimeMinutes(shifts, 9)).toBe(15); // Thursday 9 h 15 min
    expect(e.overtimeMinutes(shifts, undefined, 40)).toBe(315);
    expect(e.overtimeMinutes(shifts, 9, 48)).toBe(15);
    expect(e.overtimeMinutes(shifts, 9, 40)).toBe(315); // 15 + (2700 − 2400)
    expect(e.pay(40, 5, 200, 2)).toEqual({
      regularHours: 40,
      overtimeHours: 5,
      regularPay: 8000,
      overtimePay: 2000,
      total: 10000,
    });
    expect(() => e.pay(1, 0, -1, 1)).toThrow();
  });
});

describe("sleep cycles", () => {
  it("suggests bedtimes and wake times", () => {
    // Wake 06:30, 15 min to fall asleep, 5 cycles (450 min): 22:45
    const [bed] = e.bedtimesFor(390, 15, [5]);
    expect(e.clock(bed.time)).toBe("22:45 (10:45 PM)");
    expect(bed.sleep).toBe(450);
    // Bed 23:00 + 15 + 450 min = 06:45
    const [wake] = e.wakeTimesFor(1380, 15, [5]);
    expect(e.clock(wake.time)).toBe("06:45 (6:45 AM)");
  });
});

describe("tips and splits", () => {
  it("computes a tip", () => {
    const t = e.tip(1850, 10, 1);
    expect(t.tip).toBe(185);
    expect(t.total).toBe(2035);
    const r = e.tip(1000, 15, 3, 10);
    expect(r.perPerson).toBeCloseTo(383.3333, 4);
    expect(r.perPersonRounded).toBe(390);
    expect(r.effectiveTip).toBe(170);
    expect(r.effectiveTipPct).toBe(17);
    expect(e.tip(500, 0, 2).perPersonRounded).toBe(250);
    expect(() => e.tip(0, 10, 1)).toThrow();
    expect(() => e.tip(100, 10, 1.5)).toThrow();
  });

  it("rounds up to a step", () => {
    expect(e.roundUpTo(98000, 10)).toBe(98000);
    expect(e.roundUpTo(97750, 10)).toBe(98000);
    expect(e.roundUpTo(97750, 0)).toBe(97750);
  });

  it("splits a bill with tax and tip", () => {
    const s = e.splitBill(3400, 4, 5, 10, false, 10);
    expect(s).toMatchObject({
      tax: 170,
      tip: 340,
      total: 3910,
      perPerson: 977.5,
      perPersonRounded: 980,
      collected: 3920,
      extra: 10,
    });
    expect(e.splitBill(3400, 4, 5, 10, true).tip).toBe(357);
    const thirds = e.splitBill(100, 3);
    expect(thirds.perPersonRounded).toBe(33.34);
    expect(thirds.collected).toBe(100.02);
    expect(thirds.extra).toBeCloseTo(0.02, 10);
    expect(() => e.splitBill(100, 0)).toThrow();
  });
});

describe("slab tariffs", () => {
  it("parses slabs", () => {
    expect(e.parseSlabs("100 @ 3.5, 200 @ 5, rest @ 7")).toEqual([
      { size: 100, rate: 3.5 },
      { size: 200, rate: 5 },
      { size: Infinity, rate: 7 },
    ]);
    expect(e.parseSlabs("@ 20")).toEqual([{ size: Infinity, rate: 20 }]);
    expect(e.parseSlabs("100 units @ ₹3.5\nabove @ 6")).toHaveLength(2);
    expect(() => e.parseSlabs("rest @ 7, 100 @ 3")).toThrow("last");
    expect(() => e.parseSlabs("abc")).toThrow("Could not read");
    expect(() => e.parseSlabs("0 @ 3")).toThrow("more than 0");
  });

  it("charges telescopically", () => {
    const slabs = e.parseSlabs("100 @ 3.5, 200 @ 5, rest @ 7");
    // 100 × 3.5 + 200 × 5 + 10 × 7 = 350 + 1000 + 70
    expect(e.slabCharge(310, slabs).total).toBe(1420);
    expect(e.slabCharge(50, slabs).total).toBe(175);
    expect(e.slabCharge(0, slabs)).toEqual({ lines: [], total: 0 });
    expect(e.slabCharge(100.5, slabs).total).toBeCloseTo(352.5, 10);
    expect(() => e.slabCharge(400, e.parseSlabs("100 @ 3, 200 @ 5"))).toThrow(
      "only cover 300",
    );
    // Water: 10 × 7 + 10 × 15 + 5 × 25
    expect(
      e.slabCharge(25, e.parseSlabs("10 @ 7, 10 @ 15, rest @ 25")).total,
    ).toBe(345);
  });
});

describe("savings goal", () => {
  it("divides the goal without interest", () => {
    expect(e.savingsPerMonth(120000, 12)).toBe(10000);
    expect(e.savingsPerMonth(120000, 12, 20000)).toBeCloseTo(8333.33, 2);
    expect(e.savingsPerMonth(100, 12, 100, 5)).toBe(0);
  });

  it("uses the annuity formula with interest", () => {
    // 1,00,000 in 12 months at 12%: i = 1%, factor (1.01¹² − 1)/0.01 = 12.6825
    expect(e.savingsPerMonth(100000, 12, 0, 12)).toBeCloseTo(7884.88, 2);
    const pmt = e.savingsPerMonth(500000, 24, 50000, 7);
    expect(pmt).toBeCloseTo(17230.99, 2);
    const rows = e.savingsSchedule(24, pmt, 50000, 7);
    expect(rows[23].balance).toBeCloseTo(500000, 4);
    expect(rows[0].deposits).toBeCloseTo(50000 + pmt, 6);
  });

  it("validates and counts months to a date", () => {
    expect(() => e.savingsPerMonth(0, 12)).toThrow();
    expect(() => e.savingsPerMonth(100, 0)).toThrow();
    expect(() => e.savingsPerMonth(100, 12, -1)).toThrow();
    expect(e.monthsUntil(D(2026, 12, 24), D(2028, 12, 24))).toBe(24);
    expect(e.monthsUntil(D(2026, 12, 24), D(2027, 1, 10))).toBe(1);
    expect(e.monthsUntil(D(2024, 1, 31), D(2024, 2, 29))).toBe(1);
    expect(() => e.monthsUntil(D(2026, 12, 24), D(2026, 12, 24))).toThrow();
  });
});

describe("percentage split", () => {
  it("parses shares", () => {
    expect(e.parseShares("Rent 40, Food 25, Savings: 35%")).toEqual([
      { label: "Rent", weight: 40 },
      { label: "Food", weight: 25 },
      { label: "Savings", weight: 35 },
    ]);
    expect(e.parseShares("1\n2").map((s) => s.label)).toEqual([
      "Part 1",
      "Part 2",
    ]);
    expect(() => e.parseShares("Rent")).toThrow("Could not read");
    expect(() => e.parseShares("")).toThrow();
  });

  it("rounds so the parts add up exactly", () => {
    expect(e.largestRemainder(100, [1, 1, 1], 2)).toEqual([
      33.34, 33.33, 33.33,
    ]);
    expect(e.largestRemainder(10, [1, 1, 1], 0)).toEqual([4, 3, 3]);
    expect(e.largestRemainder(50000, [40, 25, 35], 2)).toEqual([
      20000, 12500, 17500,
    ]);
    // 100 paise ÷ 7 = 14.29 each: 14 × 7 = 98, the 2 leftover go first
    expect(e.largestRemainder(1, [1, 1, 1, 1, 1, 1, 1], 2)).toEqual([
      0.15, 0.15, 0.14, 0.14, 0.14, 0.14, 0.14,
    ]);
    expect(e.largestRemainder(0.3, [1, 2], 2)).toEqual([0.1, 0.2]);
    // Quotas 1.5, 2.5, 6 → floors 1, 2, 6; the leftover 1 goes to the first tie
    expect(e.largestRemainder(10, [15, 25, 60], 0)).toEqual([2, 2, 6]);
    expect(e.largestRemainder(0, [1, 1], 2)).toEqual([0, 0]);
  });

  it("validates weights", () => {
    expect(() => e.largestRemainder(10, [], 2)).toThrow();
    expect(() => e.largestRemainder(10, [1, -1], 2)).toThrow("negative");
    expect(() => e.largestRemainder(10, [0, 0], 2)).toThrow("more than 0");
  });
});
