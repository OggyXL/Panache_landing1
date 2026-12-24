import { describe, expect, it } from "vitest";
import { parseISODate } from "@/lib/calendar";
import { parseInputs } from "./schema";
import {
  FieldError,
  type ComputeContext,
  type FormulaMode,
  type FormulaResult,
  type FormulaSpec,
} from "./types";

/** A fixed clock and a seeded random source, so spec tests are repeatable. */
export function testContext(
  now = "2026-12-24T10:30:00",
  seed = 42,
): ComputeContext {
  let state = seed;
  return {
    now: new Date(now),
    today: parseISODate(now.slice(0, 10))!,
    // Mulberry32: small, fast and good enough for tests.
    random: () => {
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
  };
}

/**
 * Registers a test for every mode of every spec: it runs the mode's
 * `example` through validation and `compute`, and checks the result is
 * well-formed (one primary row, unique labels, no NaN/Infinity/undefined).
 * Call it from each domain's specs.test.ts.
 */
function expectWellFormed(result: FormulaResult) {
  expect(result.rows.length).toBeGreaterThan(0);
  expect(result.rows.filter((r) => r.primary)).toHaveLength(1);
  for (const row of result.rows)
    expect(row.value, row.label).not.toMatch(/NaN|Infinity|undefined/);
  // Labels must be unique: they are React keys in the result panel.
  expect(new Set(result.rows.map((r) => r.label)).size).toBe(
    result.rows.length,
  );
  for (const cell of result.table?.rows.flat() ?? [])
    expect(cell).not.toMatch(/NaN|Infinity|undefined/);
}

/** The example's raw values, with input defaults for the rest. */
function exampleValues(mode: FormulaMode) {
  const raw: Record<string, string> = {};
  for (const input of mode.inputs)
    raw[input.id] = mode.example[input.id] ?? input.default ?? "";
  return raw;
}

/**
 * Try every option of every select input (others as in the example). Each
 * must give a well-formed result or a message for the user (Error or
 * FieldError); a TypeError or RangeError means a bug.
 */
function checkAllOptions(mode: FormulaMode) {
  for (const input of mode.inputs) {
    if (input.kind !== "select") continue;
    for (const option of input.options) {
      const raw = { ...exampleValues(mode), [input.id]: option.value };
      const parsed = parseInputs(mode.inputs, raw);
      if (!parsed.ok) continue; // other inputs may not suit this option
      let result: FormulaResult;
      try {
        result = mode.compute(parsed.numbers, parsed.choices, testContext());
      } catch (e) {
        const userFacing =
          e instanceof FieldError ||
          (e instanceof Error && e.constructor === Error && e.message !== "");
        expect(userFacing, `${input.id}=${option.value}: ${String(e)}`).toBe(
          true,
        );
        continue;
      }
      expectWellFormed(result);
    }
  }
}

export function describeSpecs(
  name: string,
  specs: Record<string, FormulaSpec>,
) {
  describe(`${name}: every formula calculator mode`, () => {
    for (const [slug, spec] of Object.entries(specs)) {
      for (const mode of spec.modes) {
        it(`${slug} › ${mode.label}`, () => {
          const ids = new Set(mode.inputs.map((i) => i.id));
          expect(ids.size, "duplicate input ids").toBe(mode.inputs.length);
          // "mode" carries the selected mode in share links.
          expect(ids.has("mode"), 'input id "mode" is reserved').toBe(false);
          expect(
            spec.modes.filter((m) => m.id === mode.id),
            "duplicate mode id",
          ).toHaveLength(1);
          for (const key of Object.keys(mode.example))
            expect(ids.has(key), `example key "${key}" is not an input`).toBe(
              true,
            );
          const parsed = parseInputs(mode.inputs, exampleValues(mode));
          expect(parsed.ok ? null : parsed.errors).toBeNull();
          if (!parsed.ok) return;
          expectWellFormed(
            mode.compute(parsed.numbers, parsed.choices, testContext()),
          );
          checkAllOptions(mode);
        });
      }
    }
  });
}
