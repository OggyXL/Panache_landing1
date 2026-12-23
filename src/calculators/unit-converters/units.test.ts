import { describe, expect, it } from "vitest";
import {
  allQuantities,
  convert,
  formulaFor,
  getQuantity,
  validateValue,
  getUnit,
  type QuantityId,
} from "./units";

const c = (q: QuantityId, from: string, to: string, v: number) =>
  convert(getQuantity(q), from, to, v);

describe("unit definitions", () => {
  it("has unique unit ids and valid defaults per quantity", () => {
    for (const q of allQuantities) {
      const ids = q.units.map((u) => u.id);
      expect(new Set(ids).size, q.id).toBe(ids.length);
      expect(ids, q.id).toContain(q.defaultFrom);
      expect(ids, q.id).toContain(q.defaultTo);
      for (const [a, b] of q.commonPairs) {
        expect(ids, q.id).toContain(a);
        expect(ids, q.id).toContain(b);
      }
    }
  });

  it("round-trips every unit through every other unit", () => {
    for (const q of allQuantities) {
      for (const a of q.units) {
        for (const b of q.units) {
          const value = q.id === "temperature" ? 37.5 : 12.34;
          const back = convert(q, b.id, a.id, convert(q, a.id, b.id, value));
          expect(back, `${q.id}: ${a.id} -> ${b.id}`).toBeCloseTo(value, 9);
        }
      }
    }
  });
});

describe("known conversions", () => {
  it.each([
    ["length", "ft", "in", 1, 12],
    ["length", "m", "cm", 1, 100],
    ["length", "mi", "km", 1, 1.609344],
    ["length", "in", "cm", 1, 2.54],
    ["length", "km", "m", 0, 0],
    ["weight", "lb", "kg", 1, 0.45359237],
    ["weight", "kg", "g", 2.5, 2500],
    ["weight", "q", "kg", 1, 100],
    ["area", "ha", "m2", 1, 10000],
    ["area", "acre", "ft2", 1, 43560],
    ["volume", "galus", "l", 1, 3.785411784],
    ["volume", "l", "ml", 1.5, 1500],
    ["speed", "ms", "kmh", 1, 3.6],
    ["speed", "kmh", "ms", 36, 10],
    ["speed", "mph", "kmh", 60, 96.56064],
    ["time", "d", "h", 1, 24],
    ["time", "wk", "d", 2, 14],
    ["data", "gb", "mb", 1, 1000],
    ["data", "gib", "mib", 1, 1024],
    ["data", "b", "bit", 1, 8],
    ["pressure", "bar", "kpa", 1, 100],
    ["pressure", "atm", "pa", 1, 101325],
    ["pressure", "torr", "mmhg", 760, 759.9998917],
    ["energy", "kcal", "kj", 1, 4.184],
    ["energy", "kwh", "j", 1, 3.6e6],
    ["power", "kw", "w", 1.5, 1500],
    ["force", "kgf", "n", 1, 9.80665],
    ["angle", "turn", "deg", 1, 360],
    ["angle", "deg", "grad", 90, 100],
    ["frequency", "ghz", "mhz", 2.4, 2400],
    ["frequency", "rpm", "hz", 60, 1],
    ["fuel", "kml", "l100", 20, 5],
    ["fuel", "l100", "kml", 8, 12.5],
  ] as const)("%s: %s -> %s (%d)", (q, from, to, value, expected) => {
    expect(c(q, from, to, value)).toBeCloseTo(expected, 6);
  });

  it("returns exact clean values (no float noise)", () => {
    expect(c("length", "ft", "in", 1)).toBe(12);
    expect(c("speed", "ms", "kmh", 1)).toBe(3.6);
    expect(c("length", "m", "mm", 0.1)).toBe(100);
  });

  it("converts temperatures with offsets", () => {
    expect(c("temperature", "c", "f", 100)).toBe(212);
    expect(c("temperature", "c", "f", -40)).toBe(-40);
    expect(c("temperature", "f", "c", 98.6)).toBe(37);
    expect(c("temperature", "c", "k", 0)).toBe(273.15);
    expect(c("temperature", "k", "f", 0)).toBe(-459.67);
  });

  it("handles fuel economy reciprocals", () => {
    expect(c("fuel", "mpgus", "kml", 1)).toBeCloseTo(0.425144, 6);
    expect(c("fuel", "mpgus", "l100", 30)).toBeCloseTo(7.84049, 5);
    expect(c("fuel", "mpguk", "mpgus", 1)).toBeCloseTo(0.832674, 6);
  });

  it("handles very large and very small values", () => {
    expect(c("data", "pb", "bit", 1)).toBe(8e15);
    expect(c("energy", "ev", "j", 1)).toBe(1.602176634e-19);
  });
});

describe("validateValue", () => {
  const temp = getQuantity("temperature");
  const length = getQuantity("length");
  const fuel = getQuantity("fuel");

  it("blocks temperatures below absolute zero", () => {
    expect(validateValue(temp, getUnit(temp, "k"), -1)).toMatch(/below 0 K/);
    expect(validateValue(temp, getUnit(temp, "c"), -273.15)).toBeNull();
    expect(validateValue(temp, getUnit(temp, "c"), -300)).not.toBeNull();
  });
  it("blocks negative lengths but allows zero", () => {
    expect(validateValue(length, getUnit(length, "m"), -1)).toMatch(/negative/);
    expect(validateValue(length, getUnit(length, "m"), 0)).toBeNull();
  });
  it("requires positive fuel economy values", () => {
    expect(validateValue(fuel, getUnit(fuel, "l100"), 0)).toMatch(
      /greater than 0/,
    );
    expect(validateValue(fuel, getUnit(fuel, "kml"), 15)).toBeNull();
  });
});

describe("formulaFor", () => {
  it("describes linear, temperature and reciprocal formulas", () => {
    expect(formulaFor(getQuantity("length"), "ft", "in")).toBe("in = ft × 12");
    expect(formulaFor(getQuantity("length"), "in", "ft")).toBe("ft = in ÷ 12");
    expect(formulaFor(getQuantity("temperature"), "c", "f")).toBe(
      "°F = °C × 9/5 + 32",
    );
    expect(formulaFor(getQuantity("fuel"), "kml", "l100")).toBe(
      "L/100 km = 100 ÷ km/L",
    );
  });
});
