import { describe, expect, it } from "vitest";
import { describeSpecs, testContext } from "../formula/check-specs";
import { parseInputs } from "../formula/schema";
import { datesSpecs } from "./specs";

describeSpecs("dates", datesSpecs);

/** Run a mode with the given raw inputs on the fixed test clock (24 Dec 2026, 10:30). */
function run(slug: string, raw: Record<string, string>, mode = 0) {
  const m = datesSpecs[slug].modes[mode];
  const values: Record<string, string> = {};
  for (const input of m.inputs)
    values[input.id] = raw[input.id] ?? input.default ?? "";
  const parsed = parseInputs(m.inputs, values);
  if (!parsed.ok) throw new Error(JSON.stringify(parsed.errors));
  const result = m.compute(parsed.numbers, parsed.choices, testContext());
  const primary = result.rows.find((r) => r.primary)!.value;
  return {
    result,
    primary,
    row: (label: string) => result.rows.find((r) => r.label === label)?.value,
  };
}

describe("dates specs: worked answers", () => {
  it("defaults 'as of' to today", () => {
    // 15 Aug 2000 → 24 Dec 2026: 9,626 days to 23 Dec (age calculator example) + 1.
    expect(run("age-in-days-calculator", { dob: "2000-08-15" }).primary).toBe(
      "9,627 days",
    );
    expect(() => run("age-in-days-calculator", { dob: "2027-01-01" })).toThrow(
      /future/,
    );
  });

  it("counts hours from a birth time", () => {
    // 1 Jan 2026 00:00 → 24 Dec 2026 10:30 = 357 days 10.5 h = 8,578 h.
    const r = run("age-in-hours-calculator", { dob: "2026-01-01" });
    expect(r.primary).toBe("8,578 hours");
    expect(r.result.note).toMatch(/Approximate/);
    const s = run("age-in-seconds-calculator", {
      dob: "2026-12-24",
      birthTime: "10:29",
    });
    expect(s.primary).toBe("60 seconds");
  });

  it("handles 29 February next birthdays", () => {
    const r = run("next-birthday-calculator", {
      dob: "2000-02-29",
      leap: "mar1",
    });
    expect(r.primary).toBe("67 days");
    expect(r.row("Next birthday")).toBe("1 March 2027 (Monday)");
  });

  it("adds months with clamping and explains it", () => {
    const r = run("date-addition-calculator", {
      start: "2025-01-31",
      months: "1",
    });
    expect(r.primary).toBe("28 February 2025 (Friday)");
    expect(r.result.note).toMatch(/clamping/);
    const s = run("date-subtraction-calculator", {
      start: "2024-03-31",
      months: "1",
    });
    expect(s.primary).toBe("29 February 2024 (Thursday)");
  });

  it("counts business days with holidays", () => {
    const r = run("business-days-calculator", {
      start: "2026-12-01",
      end: "2026-12-31",
      holidays: "2026-12-25, 26-12-2026",
    });
    expect(r.primary).toBe("22 days");
    expect(() =>
      run("business-days-calculator", {
        start: "2026-12-01",
        end: "2026-12-31",
        holidays: "31/02/2026",
      }),
    ).toThrow(expect.objectContaining({ field: "holidays" }));
    const add = run(
      "business-days-calculator",
      { count: "1", start: "2026-12-25" },
      1,
    );
    expect(add.primary).toBe("28 December 2026 (Monday)");
  });

  it("measures an overnight shift", () => {
    const r = run("time-duration-calculator", {
      start: "22:00",
      end: "06:30",
      break: "30",
    });
    expect(r.primary).toBe("8 h");
    expect(r.row("Crosses midnight")).toMatch(/Yes/);
  });

  it("adds and subtracts clock times", () => {
    expect(
      run("time-addition-calculator", { time: "22:30", h: "3", m: "45" })
        .primary,
    ).toBe("2:15 AM (02:15)");
    expect(
      run("time-subtraction-calculator", { ah: "1", bh: "2" }, 1).primary,
    ).toBe("−1 h");
  });

  it("counts down and handles the past", () => {
    // 24 Dec 2026 10:30 → 1 Jan 2027 00:00 = 7 days 13 h 30 min.
    expect(
      run("countdown-calculator", { target: "2027-01-01T00:00" }).primary,
    ).toBe("7 days 13 h 30 min 0 s");
    const past = run("countdown-calculator", { target: "2026-12-24T10:00" });
    expect(past.result.rows[0].label).toBe("Time since");
    expect(past.primary).toBe("0 days 0 h 30 min 0 s");
  });

  it("finds ISO weeks both ways", () => {
    expect(run("week-number-calculator", { date: "2021-01-01" }).primary).toBe(
      "Week 53 of 2020",
    );
    expect(() =>
      run("week-number-calculator", { year: "2025", week: "53" }, 1),
    ).toThrow(/52/);
  });

  it("explains leap years", () => {
    expect(run("leap-year-calculator", { year: "2000" }).primary).toBe(
      "2000 is a leap year",
    );
    expect(run("leap-year-calculator", {}).row("Next leap year")).toBe("2028");
  });

  it("builds calendars", () => {
    const m = run("calendar-generator", { month: "current", weekStart: "sun" });
    expect(m.primary).toBe("December 2026");
    expect(m.result.table!.rows[0]).toEqual(["", "", "1", "2", "3", "4", "5"]);
    const y = run("calendar-generator", { year: "2026" }, 1);
    expect(
      y.result.table!.rows.filter((r) => r[0]).map((r) => r[0]),
    ).toHaveLength(12);
  });

  it("converts time zones", () => {
    const r = run("time-zone-converter", { when: "2026-12-24T18:30" });
    expect(r.primary).toBe("8:00 AM, Thu 24 December 2026");
    expect(r.row("Offset of America/New_York")).toBe("UTC−05:00");
    const gap = run("time-zone-converter", {
      when: "2026-03-08T02:30",
      from: "America/New_York",
      to: "UTC",
    });
    expect(gap.primary).toBe("7:30 AM, Sun 8 March 2026");
    expect(gap.result.note).toMatch(/does not exist/);
  });

  it("rejects historical dates before birth", () => {
    expect(() =>
      run("historical-age-calculator", { dob: "2000-01-02", on: "2000-01-01" }),
    ).toThrow(/before the date of birth/);
    expect(
      run("historical-age-calculator", { dob: "1869-10-02", on: "1947-08-15" })
        .primary,
    ).toBe("77 years, 10 months, 13 days");
  });
});
