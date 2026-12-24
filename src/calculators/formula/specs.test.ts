import { describe, expect, it } from "vitest";
import { constructionSpecs } from "../construction/specs";
import { educationSpecs } from "../education/specs";
import { geometrySpecs } from "../geometry/specs";
import { healthSpecs } from "../health/specs";
import { statisticsSpecs } from "../statistics/specs";
import { travelSpecs } from "../travel/specs";
import { parseInputs } from "./schema";

const all = {
  ...geometrySpecs,
  ...statisticsSpecs,
  ...healthSpecs,
  ...travelSpecs,
  ...educationSpecs,
  ...constructionSpecs,
};

describe("every formula calculator mode", () => {
  for (const [slug, spec] of Object.entries(all)) {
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
        const raw: Record<string, string> = {};
        for (const input of mode.inputs)
          raw[input.id] = mode.example[input.id] ?? input.default ?? "";
        const parsed = parseInputs(mode.inputs, raw);
        expect(parsed.ok ? null : parsed.errors).toBeNull();
        if (!parsed.ok) return;
        const result = mode.compute(parsed.numbers, parsed.choices);
        expect(result.rows.length).toBeGreaterThan(0);
        expect(result.rows.filter((r) => r.primary)).toHaveLength(1);
        for (const row of result.rows)
          expect(row.value, row.label).not.toMatch(/NaN|Infinity|undefined/);
        // Labels must be unique: they are React keys in the result panel.
        expect(new Set(result.rows.map((r) => r.label)).size).toBe(
          result.rows.length,
        );
      });
    }
  }
});
