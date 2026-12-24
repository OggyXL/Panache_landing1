import { describe, expect, it } from "vitest";
import { parseInputs } from "./schema";
import type { InputSpec } from "./types";

const inputs: InputSpec[] = [
  { id: "a", label: "Length", min: 0, exclusiveMin: true },
  { id: "b", label: "Count", integer: true, min: 1, max: 10 },
  { id: "c", label: "Extra", optional: true },
  {
    id: "u",
    label: "Unit",
    kind: "select",
    default: "m",
    options: [
      { value: "m", label: "m" },
      { value: "ft", label: "ft" },
    ],
  },
];

describe("parseInputs", () => {
  it("parses valid input, ignoring commas and empty optional fields", () => {
    const r = parseInputs(inputs, { a: "1,250.5", b: "3", c: "", u: "ft" });
    expect(r).toEqual({
      ok: true,
      numbers: { a: 1250.5, b: 3 },
      choices: { u: "ft" },
    });
  });

  it("reports one error per field", () => {
    const r = parseInputs(inputs, { a: "0", b: "2.5", c: "abc", u: "zz" });
    expect(r.ok).toBe(false);
    if (!r.ok)
      expect(r.errors).toEqual({
        a: "Length must be greater than 0",
        b: "Count must be a whole number",
        c: "Extra must be a valid number",
      });
  });

  it("requires non-optional fields and enforces ranges", () => {
    const r = parseInputs(inputs, { a: "", b: "11" });
    expect(r.ok).toBe(false);
    if (!r.ok)
      expect(r.errors).toEqual({
        a: "Length is required",
        b: "Count must be at most 10",
      });
  });

  it("rejects things Number() would accept", () => {
    for (const bad of ["0x10", "Infinity", "1 2", "--1"]) {
      const r = parseInputs([inputs[2]], { c: bad });
      expect(r.ok, bad).toBe(false);
    }
  });

  it("falls back to the default for an unknown option", () => {
    const r = parseInputs([inputs[3]], { u: "yards" });
    expect(r).toEqual({ ok: true, numbers: {}, choices: { u: "m" } });
  });
});
