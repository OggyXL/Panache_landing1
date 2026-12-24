import { describe, expect, it } from "vitest";
import { toISODate } from "@/lib/calendar";
import * as d from "./logic";

const D = d.toDate;
const iso = toISODate;

describe("parsing and formatting", () => {
  it("parses dates, clocks and date-times", () => {
    expect(D("2024-02-29")).toEqual({ year: 2024, month: 2, day: 29 });
    expect(() => D("2023-02-29")).toThrow();
    expect(d.parseClock("09:05")).toBe(9 * 3600 + 5 * 60);
    expect(d.parseClock("23:59:59")).toBe(86_399);
    expect(() => d.parseClock("24:00")).toThrow();
    expect(() => d.parseClock("9am")).toThrow();
    expect(d.parseWallClock("2026-12-24T10:30")).toEqual({
      date: { year: 2026, month: 12, day: 24 },
      seconds: 37_800,
    });
    expect(() => d.parseWallClock("2026-12-24")).toThrow();
  });

  it("round-trips wall-clock seconds across a year end", () => {
    const w = d.parseWallClock("2026-12-31T23:59");
    expect(d.fromWallSeconds(d.wallSeconds(w) + 60)).toEqual({
      date: { year: 2027, month: 1, day: 1 },
      seconds: 0,
    });
  });

  it("formats clocks and durations", () => {
    expect(d.clock24(0)).toBe("00:00");
    expect(d.clock24(13 * 3600 + 5 * 60 + 7)).toBe("13:05:07");
    expect(d.clock12(0)).toBe("12:00 AM");
    expect(d.clock12(12 * 3600)).toBe("12:00 PM");
    expect(d.clock12(14 * 3600 + 5 * 60)).toBe("2:05 PM");
    expect(d.formatHms(0)).toBe("0 s");
    expect(d.formatHms(90_061)).toBe("1 day 1 h 1 min 1 s");
    expect(d.formatHms(90_061, false)).toBe("25 h 1 min 1 s");
    expect(d.formatHms(-3600)).toBe("−1 h");
    expect(d.ymd(1, 2, 1)).toBe("1 year, 2 months, 1 day");
  });
});

describe("birthdays and age", () => {
  const leapling = D("2000-02-29");

  it("observes 29 February birthdays on 28 Feb or 1 Mar", () => {
    expect(iso(d.birthdayIn(leapling, 2025))).toBe("2025-02-28");
    expect(iso(d.birthdayIn(leapling, 2025, "mar1"))).toBe("2025-03-01");
    expect(iso(d.birthdayIn(leapling, 2028, "mar1"))).toBe("2028-02-29");
  });

  it("finds the next birthday", () => {
    // 24 Dec 2026 → 28 Feb 2027: 7 + 31 + 28 = 66 days; 1 Jan 2027 is a Friday.
    const n = d.nextBirthday(leapling, D("2026-12-24"));
    expect(iso(n.date)).toBe("2027-02-28");
    expect(n.daysUntil).toBe(66);
    expect(n.weekday).toBe("Sunday");
    expect(n.turning).toBe(27);
    const m = d.nextBirthday(leapling, D("2026-12-24"), "mar1");
    expect([iso(m.date), m.daysUntil, m.weekday]).toEqual([
      "2027-03-01",
      67,
      "Monday",
    ]);
  });

  it("handles a birthday today and one just passed", () => {
    const today = d.nextBirthday(D("1990-12-24"), D("2026-12-24"));
    expect(today).toMatchObject({ daysUntil: 0, turning: 36, isToday: true });
    const passed = d.nextBirthday(D("1990-12-23"), D("2026-12-24"));
    expect(iso(passed.date)).toBe("2027-12-23");
    expect(passed.daysUntil).toBe(364);
    expect(passed.turning).toBe(37);
    expect(() => d.nextBirthday(D("2027-01-01"), D("2026-12-24"))).toThrow();
  });

  it("lists upcoming birthdays", () => {
    const list = d.birthdaysFrom(leapling, 2027, 3);
    expect(list.map((b) => iso(b.date))).toEqual([
      "2027-02-28",
      "2028-02-29",
      "2029-02-28",
    ]);
    expect(list.map((b) => b.age)).toEqual([27, 28, 29]);
  });

  it("counts time lived in hours, minutes and seconds", () => {
    const a = d.ageInUnits(
      d.parseWallClock("2000-01-01T00:00"),
      d.parseWallClock("2000-01-02T06:30"),
    );
    expect(a).toEqual({
      totalSeconds: 109_800,
      totalMinutes: 1830,
      totalHours: 30,
      totalDays: 1,
    });
    // 2000 is a leap year, 1900 is not.
    const leap = d.ageInUnits(
      d.parseWallClock("2000-02-28T12:00"),
      d.parseWallClock("2000-03-01T12:00"),
    );
    expect(leap.totalHours).toBe(48);
    const century = d.ageInUnits(
      d.parseWallClock("1900-02-28T12:00"),
      d.parseWallClock("1900-03-01T12:00"),
    );
    expect(century.totalHours).toBe(24);
    expect(() =>
      d.ageInUnits(
        d.parseWallClock("2000-01-02T00:00"),
        d.parseWallClock("2000-01-01T00:00"),
      ),
    ).toThrow();
  });

  it("reuses the exact age calculation", () => {
    const age = d.calculateAge(D("2000-08-15"), D("2026-12-23"));
    expect([age.years, age.months, age.days, age.totalDays]).toEqual([
      26, 4, 8, 9626,
    ]);
  });
});

describe("zodiac", () => {
  it("finds Western sun signs at the boundaries", () => {
    expect(d.westernSign(3, 20).name).toBe("Pisces");
    expect(d.westernSign(3, 21).name).toBe("Aries");
    expect(d.westernSign(12, 21).name).toBe("Sagittarius");
    expect(d.westernSign(12, 22).name).toBe("Capricorn");
    expect(d.westernSign(1, 19).name).toBe("Capricorn");
    expect(d.westernSign(1, 20).name).toBe("Aquarius");
    expect(d.westernSign(2, 29).name).toBe("Pisces");
    expect(d.westernSign(8, 15).name).toBe("Leo");
  });

  it("flags dates next to a boundary", () => {
    expect(d.isCusp(D("2026-03-21"))).toBe(true);
    expect(d.isCusp(D("2026-03-20"))).toBe(true);
    expect(d.isCusp(D("2026-03-22"))).toBe(false);
    expect(d.isCusp(D("2026-12-31"))).toBe(false);
  });

  it("covers every day of a leap year exactly once", () => {
    const counts = new Map<string, number>();
    for (let i = 0; i < 366; i++) {
      const day = d.addDays(D("2024-01-01"), i);
      const s = d.westernSign(day.month, day.day).name;
      counts.set(s, (counts.get(s) ?? 0) + 1);
    }
    expect(counts.size).toBe(12);
  });

  it("finds the Chinese zodiac by Gregorian year", () => {
    expect(d.chineseZodiac(1900)).toEqual({ animal: "Rat", element: "Metal" });
    expect(d.chineseZodiac(2024)).toEqual({
      animal: "Dragon",
      element: "Wood",
    });
    expect(d.chineseZodiac(2026)).toEqual({ animal: "Horse", element: "Fire" });
    expect(d.chineseZodiac(1899)).toEqual({ animal: "Pig", element: "Earth" });
  });
});

describe("retirement date", () => {
  it("uses the birthday or the end of that month", () => {
    expect(iso(d.retirementDate(D("1966-08-15"), 60))).toBe("2026-08-15");
    expect(iso(d.retirementDate(D("1966-08-15"), 60, "month-end"))).toBe(
      "2026-08-31",
    );
    // Born on the 1st: last day of the previous month (FR 56).
    expect(iso(d.retirementDate(D("1966-08-01"), 60, "month-end"))).toBe(
      "2026-07-31",
    );
    expect(iso(d.retirementDate(D("1966-01-01"), 60, "month-end"))).toBe(
      "2025-12-31",
    );
  });

  it("handles 29 February", () => {
    expect(iso(d.retirementDate(D("1964-02-29"), 60))).toBe("2024-02-29");
    expect(iso(d.retirementDate(D("1964-02-29"), 62))).toBe("2026-02-28");
    expect(iso(d.retirementDate(D("1964-02-29"), 60, "month-end"))).toBe(
      "2024-02-29",
    );
  });
});

describe("adding and subtracting dates", () => {
  const off = (years = 0, months = 0, weeks = 0, days = 0) => ({
    years,
    months,
    weeks,
    days,
  });

  it("clamps month ends", () => {
    const r = d.shiftDate(D("2025-01-31"), off(0, 1));
    expect(iso(r.date)).toBe("2025-02-28");
    expect(r.clamped).toBe(true);
    expect(iso(d.shiftDate(D("2024-01-31"), off(0, 1)).date)).toBe(
      "2024-02-29",
    );
    expect(iso(d.shiftDate(D("2024-02-29"), off(1)).date)).toBe("2025-02-28");
    expect(iso(d.shiftDate(D("2026-03-31"), off(0, 1), -1).date)).toBe(
      "2026-02-28",
    );
    expect(d.shiftDate(D("2026-03-15"), off(0, 1)).clamped).toBe(false);
  });

  it("crosses year boundaries with days and weeks", () => {
    expect(iso(d.shiftDate(D("2026-12-24"), off(0, 0, 0, 10)).date)).toBe(
      "2027-01-03",
    );
    expect(iso(d.shiftDate(D("2026-12-24"), off(0, 0, 2)).date)).toBe(
      "2027-01-07",
    );
    expect(iso(d.shiftDate(D("2026-01-01"), off(0, 0, 0, 1), -1).date)).toBe(
      "2025-12-31",
    );
    // Months first, then days: 31 Jan + 1 month + 1 day = 1 Mar (2025).
    expect(iso(d.shiftDate(D("2025-01-31"), off(0, 1, 0, 1)).date)).toBe(
      "2025-03-01",
    );
    expect(() => d.shiftDate(D("9999-12-31"), off(0, 0, 0, 1))).toThrow();
  });
});

describe("working and business days", () => {
  // December 2026: 1st is a Tuesday, 31st a Thursday.
  const start = D("2026-12-01");
  const end = D("2026-12-31");

  it("counts weekdays with either weekend", () => {
    expect(d.workingDays(start, end, "sat-sun")).toMatchObject({
      totalDays: 31,
      workingDays: 23,
      weekendDays: 8,
    });
    expect(d.workingDays(start, end, "sun").workingDays).toBe(27);
    expect(d.workingDays(end, start, "sat-sun").workingDays).toBe(23);
    expect(
      d.workingDays(D("2026-12-24"), D("2026-12-24"), "sat-sun"),
    ).toMatchObject({ totalDays: 1, workingDays: 1 });
    expect(
      d.workingDays(D("2026-12-26"), D("2026-12-26"), "sat-sun").workingDays,
    ).toBe(0);
  });

  it("excludes holidays that fall on working days", () => {
    const hols = d.parseHolidays("2026-12-25\n26/12/2026");
    const r = d.workingDays(start, end, "sat-sun", hols);
    expect(r.workingDays).toBe(22);
    expect(r.holidaysExcluded.map(iso)).toEqual(["2026-12-25"]);
    expect(r.holidaysOnWeekends).toBe(1);
    expect(d.workingDays(start, end, "sun", hols).workingDays).toBe(25);
  });

  it("parses holiday lists", () => {
    expect(
      d
        .parseHolidays("2026-12-25, 26/12/2026; 2026-12-25\n\n1.1.2027")
        .map(iso),
    ).toEqual(["2026-12-25", "2026-12-26", "2027-01-01"]);
    expect(d.parseHolidays("  ")).toEqual([]);
    expect(() => d.parseHolidays("2026-02-30")).toThrow(/2026-02-30/);
    expect(() => d.parseHolidays("next friday")).toThrow();
  });

  it("adds business days", () => {
    const fri = D("2026-12-25");
    expect(iso(d.addBusinessDays(fri, 1, "sat-sun").date)).toBe("2026-12-28");
    expect(iso(d.addBusinessDays(fri, 1, "sun").date)).toBe("2026-12-26");
    expect(
      iso(d.addBusinessDays(fri, 1, "sat-sun", [D("2026-12-28")]).date),
    ).toBe("2026-12-29");
    expect(iso(d.addBusinessDays(D("2026-12-28"), -1, "sat-sun").date)).toBe(
      "2026-12-25",
    );
    expect(iso(d.addBusinessDays(fri, 0, "sat-sun").date)).toBe("2026-12-25");
    const five = d.addBusinessDays(D("2026-12-24"), 5, "sat-sun");
    expect(iso(five.date)).toBe("2026-12-31");
    expect(five.calendarDays).toBe(7);
    expect(five.skipped).toBe(2);
    expect(() => d.addBusinessDays(fri, 1.5, "sat-sun")).toThrow();
  });
});

describe("clock times", () => {
  it("measures durations, crossing midnight", () => {
    expect(
      d.clockDuration(d.parseClock("09:15"), d.parseClock("17:45")),
    ).toEqual({
      seconds: 8.5 * 3600,
      overnight: false,
    });
    expect(
      d.clockDuration(d.parseClock("22:00"), d.parseClock("06:00")),
    ).toEqual({
      seconds: 8 * 3600,
      overnight: true,
    });
    expect(d.clockDuration(3600, 3600).seconds).toBe(0);
  });

  it("adds and subtracts time across days", () => {
    expect(d.addToClock(d.parseClock("22:30"), 3 * 3600)).toEqual({
      seconds: 1.5 * 3600,
      dayOffset: 1,
    });
    expect(d.addToClock(d.parseClock("01:00"), -2 * 3600)).toEqual({
      seconds: 23 * 3600,
      dayOffset: -1,
    });
    expect(d.addToClock(0, 50 * 3600).dayOffset).toBe(2);
    expect(d.toSeconds(1, 30, 15)).toBe(5415);
  });
});

describe("ISO weeks", () => {
  it("numbers weeks around year ends", () => {
    expect(d.isoWeek(D("2026-12-24"))).toEqual({ week: 52, weekYear: 2026 });
    expect(d.isoWeek(D("2021-01-01"))).toEqual({ week: 53, weekYear: 2020 });
    expect(d.isoWeek(D("2027-01-01"))).toEqual({ week: 53, weekYear: 2026 });
    expect(d.isoWeek(D("2024-12-30"))).toEqual({ week: 1, weekYear: 2025 });
    expect(d.isoWeek(D("2008-12-29"))).toEqual({ week: 1, weekYear: 2009 });
    expect(d.isoWeek(D("2026-01-01"))).toEqual({ week: 1, weekYear: 2026 });
  });

  it("knows long years and week start dates", () => {
    expect(d.isoWeeksInYear(2026)).toBe(53);
    expect(d.isoWeeksInYear(2020)).toBe(53);
    expect(d.isoWeeksInYear(2015)).toBe(53);
    expect(d.isoWeeksInYear(2025)).toBe(52);
    expect(iso(d.isoWeekStart(2026, 1))).toBe("2025-12-29");
    expect(iso(d.isoWeekStart(2026, 53))).toBe("2026-12-28");
    expect(iso(d.isoWeekStart(2025, 1))).toBe("2024-12-30");
    expect(() => d.isoWeekStart(2025, 53)).toThrow(/52/);
    expect(() => d.isoWeekStart(2025, 0)).toThrow();
    // Round trip for every week of a few years.
    for (const y of [2020, 2025, 2026]) {
      for (let w = 1; w <= d.isoWeeksInYear(y); w++)
        expect(d.isoWeek(d.isoWeekStart(y, w))).toEqual({
          week: w,
          weekYear: y,
        });
    }
  });
});

describe("leap years", () => {
  it("applies the Gregorian rule", () => {
    expect([2024, 2023, 1900, 2000, 2100, 2400].map(d.isLeapYear)).toEqual([
      true,
      false,
      false,
      true,
      false,
      true,
    ]);
    expect(d.nextLeapYear(2024)).toBe(2028);
    expect(d.nextLeapYear(2096)).toBe(2104);
    expect(d.previousLeapYear(2104)).toBe(2096);
    expect(d.previousLeapYear(5)).toBe(4);
    expect(d.previousLeapYear(4)).toBeNull();
  });

  it("explains the rule", () => {
    expect(d.leapYearSteps(1900).at(-1)).toMatch(/not a leap year/);
    expect(d.leapYearSteps(2000).at(-1)).toMatch(/is a leap year/);
    expect(d.leapYearSteps(2026)).toHaveLength(2);
  });
});

describe("calendar grid", () => {
  it("lays out a month with Monday or Sunday first", () => {
    // 1 Feb 2026 is a Sunday.
    const mon = d.monthGrid(2026, 2, "mon");
    expect(mon).toHaveLength(5);
    expect(mon[0]).toEqual(["", "", "", "", "", "", "1"]);
    expect(mon[4][5]).toBe("28");
    const sun = d.monthGrid(2026, 2, "sun");
    expect(sun).toHaveLength(4);
    expect(sun[0][0]).toBe("1");
    expect(sun[3][6]).toBe("28");
    expect(d.monthGrid(2024, 2, "sun").flat().filter(Boolean)).toHaveLength(29);
    expect(d.calendarHeaders("mon")[0]).toBe("Mon");
    expect(d.calendarHeaders("sun")[0]).toBe("Sun");
  });
});

describe("time zones", () => {
  const w = d.parseWallClock;

  it("finds offsets, including half and quarter hours", () => {
    const t = Date.UTC(2026, 11, 24, 12);
    expect(d.offsetSeconds("Asia/Kolkata", t)).toBe(19_800);
    expect(d.offsetSeconds("Asia/Kathmandu", t)).toBe(20_700);
    expect(d.offsetSeconds("UTC", t)).toBe(0);
    expect(d.offsetSeconds("America/New_York", t)).toBe(-18_000);
    expect(d.offsetSeconds("America/New_York", Date.UTC(2026, 6, 1))).toBe(
      -14_400,
    );
    expect(d.formatOffset(19_800)).toBe("UTC+05:30");
    expect(d.formatOffset(-18_000)).toBe("UTC−05:00");
    expect(d.formatOffset(0)).toBe("UTC+00:00");
    expect(() => d.offsetSeconds("Mars/Olympus", t)).toThrow();
  });

  it("converts between zones in winter and summer", () => {
    const winter = d.zonedToInstant(w("2026-12-24T18:30"), "Asia/Kolkata");
    expect(winter).toEqual({ ms: Date.UTC(2026, 11, 24, 13), status: "ok" });
    const ny = d.wallClockIn("America/New_York", winter.ms);
    expect([d.toISODate(ny.date), d.clock24(ny.seconds)]).toEqual([
      "2026-12-24",
      "08:00",
    ]);
    const summer = d.zonedToInstant(w("2026-07-01T12:00"), "Europe/London");
    expect(summer.ms).toBe(Date.UTC(2026, 6, 1, 11));
    expect(d.clock24(d.wallClockIn("Asia/Kolkata", summer.ms).seconds)).toBe(
      "16:30",
    );
  });

  it("handles DST gaps and overlaps", () => {
    // US clocks jump from 02:00 to 03:00 on 8 March 2026.
    const gap = d.zonedToInstant(w("2026-03-08T02:30"), "America/New_York");
    expect(gap.status).toBe("gap");
    expect(gap.ms).toBe(Date.UTC(2026, 2, 8, 7, 30));
    expect(d.clock24(d.wallClockIn("America/New_York", gap.ms).seconds)).toBe(
      "03:30",
    );
    // …and go back from 02:00 to 01:00 on 1 November 2026: earlier instant used.
    const overlap = d.zonedToInstant(w("2026-11-01T01:30"), "America/New_York");
    expect(overlap).toEqual({
      ms: Date.UTC(2026, 10, 1, 5, 30),
      status: "ambiguous",
    });
    // UK clocks jump from 01:00 to 02:00 on 29 March 2026.
    expect(
      d.zonedToInstant(w("2026-03-29T01:30"), "Europe/London").status,
    ).toBe("gap");
  });

  it("crosses the date line", () => {
    const t = d.zonedToInstant(w("2026-12-31T22:00"), "Asia/Kolkata");
    const nz = d.wallClockIn("Pacific/Auckland", t.ms);
    // NZDT is UTC+13: 16:30 UTC → 05:30 next day.
    expect(d.toISODate(nz.date)).toBe("2027-01-01");
    expect(d.clock24(nz.seconds)).toBe("05:30");
    expect(d.dayShiftLabel(D("2026-12-31"), nz.date)).toBe("next day");
  });
});
