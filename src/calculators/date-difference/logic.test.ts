import { describe, expect, it } from "vitest";
import { parseISODate, type CalendarDate } from "@/lib/calendar";
import { countWeekdays, dateDifference } from "./logic";

const d = (iso: string): CalendarDate => parseISODate(iso)!;

describe("dateDifference", () => {
  it("returns zero for the same date", () => {
    const r = dateDifference(d("2025-06-15"), d("2025-06-15"));
    expect([r.years, r.months, r.days, r.totalDays]).toEqual([0, 0, 0, 0]);
  });

  it("counts one day when the end date is included", () => {
    expect(
      dateDifference(d("2025-06-15"), d("2025-06-15"), { includeEndDate: true })
        .totalDays,
    ).toBe(1);
  });

  it("handles a full leap year", () => {
    expect(dateDifference(d("2024-01-01"), d("2025-01-01")).totalDays).toBe(
      366,
    );
    const r = dateDifference(d("2024-01-01"), d("2024-12-31"), {
      includeEndDate: true,
    });
    expect(r.totalDays).toBe(366);
    expect([r.years, r.months, r.days]).toEqual([1, 0, 0]);
  });

  it("handles February in leap and non-leap years", () => {
    expect(dateDifference(d("2024-02-01"), d("2024-03-01")).totalDays).toBe(29);
    expect(dateDifference(d("2023-02-01"), d("2023-03-01")).totalDays).toBe(28);
  });

  it("splits into years, months and days", () => {
    const r = dateDifference(d("2020-03-15"), d("2025-07-20"));
    expect([r.years, r.months, r.days]).toEqual([5, 4, 5]);
    expect(r.totalMonths).toBe(64);
    expect(r.weeks * 7 + r.remainderDays).toBe(r.totalDays);
  });

  it("handles month-end start dates", () => {
    const r = dateDifference(d("2025-01-31"), d("2025-03-01"));
    expect([r.years, r.months, r.days]).toEqual([0, 1, 1]);
    expect(r.totalDays).toBe(29);
  });

  it("swaps reversed dates and flags them", () => {
    const r = dateDifference(d("2025-12-25"), d("2025-01-01"));
    expect(r.reversed).toBe(true);
    expect(r.totalDays).toBe(358);
    expect(r.start).toEqual(d("2025-01-01"));
  });

  it("derives hours and minutes", () => {
    const r = dateDifference(d("2025-01-01"), d("2025-01-03"));
    expect(r.totalHours).toBe(48);
    expect(r.totalMinutes).toBe(2880);
  });

  it("spans long ranges", () => {
    expect(dateDifference(d("1900-01-01"), d("2000-01-01")).totalDays).toBe(
      36524,
    );
  });
});

describe("countWeekdays", () => {
  it("counts Monday to Friday only", () => {
    // 2024-01-01 is a Monday.
    expect(countWeekdays(d("2024-01-01"), 7)).toBe(5);
    expect(countWeekdays(d("2024-01-01"), 5)).toBe(5);
    expect(countWeekdays(d("2024-01-06"), 2)).toBe(0); // Sat + Sun
    expect(countWeekdays(d("2024-01-05"), 4)).toBe(2); // Fri, Sat, Sun, Mon
    expect(countWeekdays(d("2024-01-01"), 0)).toBe(0);
  });

  it("is reported alongside weekend days", () => {
    const r = dateDifference(d("2024-01-01"), d("2024-01-31"), {
      includeEndDate: true,
    });
    expect(r.weekdays).toBe(23);
    expect(r.weekendDays).toBe(8);
  });
});
