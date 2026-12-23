import { describe, expect, it } from "vitest";
import { z } from "zod";
import { dateField, fieldErrors, numberField } from "./validation";

describe("numberField", () => {
  const field = numberField({ label: "Amount", min: 0, max: 100 });

  it("parses numeric strings, including thousands separators", () => {
    expect(field.parse("42.5")).toBe(42.5);
    expect(field.parse(" 10 ")).toBe(10);
    expect(numberField({ label: "X" }).parse("1,00,000")).toBe(100000);
  });
  it("rejects empty input instead of treating it as zero", () => {
    expect(field.safeParse("").success).toBe(false);
    expect(field.safeParse("   ").success).toBe(false);
  });
  it("rejects non-numbers and out-of-range values", () => {
    expect(field.safeParse("abc").success).toBe(false);
    expect(field.safeParse("Infinity").success).toBe(false);
    expect(field.safeParse("-1").success).toBe(false);
    expect(field.safeParse("101").success).toBe(false);
  });
  it("enforces integers when asked", () => {
    expect(
      numberField({ label: "N", integer: true }).safeParse("2.5").success,
    ).toBe(false);
  });
});

describe("dateField", () => {
  it("accepts YYYY-MM-DD and rejects other formats", () => {
    expect(dateField("Date").safeParse("2024-02-29").success).toBe(true);
    expect(dateField("Date").safeParse("29/02/2024").success).toBe(false);
    expect(dateField("Date").safeParse("").success).toBe(false);
  });
});

describe("fieldErrors", () => {
  it("maps the first error per field", () => {
    const schema = z.object({
      a: numberField({ label: "A" }),
      b: numberField({ label: "B" }),
    });
    const result = schema.safeParse({ a: "", b: "x" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(fieldErrors(result.error)).toEqual({
        a: "A is required",
        b: "B must be a valid number",
      });
    }
  });
});
