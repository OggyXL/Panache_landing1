import { describe, expect, it } from "vitest";
import {
  addMonths,
  calculateAge,
  daysInMonth,
  isLeapYear,
  parseISODate,
  todayCalendarDate,
  type CalendarDate,
} from "./logic";

const d = (iso: string): CalendarDate => {
  const parsed = parseISODate(iso);
  if (!parsed) throw new Error(`bad test date ${iso}`);
  return parsed;
};

describe("calendar helpers", () => {
  it("detects leap years, including century rules", () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2023)).toBe(false);
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2000)).toBe(true);
  });

  it("knows month lengths", () => {
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2023, 2)).toBe(28);
    expect(daysInMonth(2023, 4)).toBe(30);
    expect(daysInMonth(2023, 12)).toBe(31);
  });

  it("parses valid ISO dates and rejects invalid input", () => {
    expect(parseISODate("2000-08-15")).toEqual({
      year: 2000,
      month: 8,
      day: 15,
    });
    expect(parseISODate("2024-02-29")).not.toBeNull();
    expect(parseISODate("2023-02-29")).toBeNull();
    expect(parseISODate("2023-13-01")).toBeNull();
    expect(parseISODate("2023-00-10")).toBeNull();
    expect(parseISODate("")).toBeNull();
    expect(parseISODate("15/08/2000")).toBeNull();
  });

  it("clamps the day when adding months", () => {
    expect(addMonths(d("2023-01-31"), 1)).toEqual(d("2023-02-28"));
    expect(addMonths(d("2024-01-31"), 1)).toEqual(d("2024-02-29"));
    expect(addMonths(d("2023-11-15"), 3)).toEqual(d("2024-02-15"));
  });

  it("reads today from a provided clock", () => {
    expect(todayCalendarDate(new Date(2026, 11, 23, 23, 59))).toEqual(
      d("2026-12-23"),
    );
  });
});

describe("calculateAge", () => {
  it("matches the specification example", () => {
    const age = calculateAge(d("2000-08-15"), d("2026-12-23"));
    expect([age.years, age.months, age.days]).toEqual([26, 4, 8]);
    expect(age.bornOn).toBe("Tuesday");
    expect(age.totalDays).toBe(9626);
  });

  it("returns zero on the day of birth", () => {
    const age = calculateAge(d("2020-05-05"), d("2020-05-05"));
    expect([age.years, age.months, age.days, age.totalDays]).toEqual([
      0, 0, 0, 0,
    ]);
    expect(age.nextBirthday.daysUntil).toBe(0);
    expect(age.nextBirthday.turning).toBe(0);
  });

  it("counts a birthday today as zero days away", () => {
    const age = calculateAge(d("1990-03-10"), d("2025-03-10"));
    expect(age.years).toBe(35);
    expect(age.nextBirthday.daysUntil).toBe(0);
    expect(age.nextBirthday.turning).toBe(35);
  });

  it("handles the day before a birthday", () => {
    const age = calculateAge(d("1990-03-10"), d("2025-03-09"));
    expect([age.years, age.months, age.days]).toEqual([34, 11, 27]);
    expect(age.nextBirthday.daysUntil).toBe(1);
  });

  it("handles month-end births without negative days", () => {
    const age = calculateAge(d("2023-01-31"), d("2023-03-01"));
    expect([age.years, age.months, age.days]).toEqual([0, 1, 1]);
  });

  it("treats 28 Feb as a leapling's birthday in non-leap years", () => {
    const age = calculateAge(d("2000-02-29"), d("2001-02-28"));
    expect([age.years, age.months, age.days]).toEqual([1, 0, 0]);

    const before = calculateAge(d("2000-02-29"), d("2023-01-01"));
    expect(before.nextBirthday.date).toEqual(d("2023-02-28"));

    const leap = calculateAge(d("2000-02-29"), d("2024-01-01"));
    expect(leap.nextBirthday.date).toEqual(d("2024-02-29"));
  });

  it("rolls the next birthday into the following year", () => {
    const age = calculateAge(d("2000-01-01"), d("2026-12-31"));
    expect(age.nextBirthday.date).toEqual(d("2027-01-01"));
    expect(age.nextBirthday.daysUntil).toBe(1);
    expect(age.nextBirthday.turning).toBe(27);
  });

  it("handles very old dates and long spans", () => {
    const age = calculateAge(d("0001-01-01"), d("2001-01-01"));
    expect(age.years).toBe(2000);
    expect(age.totalDays).toBe(730485);
  });

  it("rejects a birth date after the as-of date", () => {
    expect(() => calculateAge(d("2030-01-01"), d("2026-01-01"))).toThrow(
      RangeError,
    );
  });
});
