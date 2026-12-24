import { describe, expect, it } from "vitest";
import * as c from "./logic";

describe("concrete and mortar", () => {
  it("matches the standard M20 calculation", () => {
    // 1 m³ M20: dry 1.54 m³, cement = 1.54 / 5.5 = 0.28 m³ = 403.2 kg ≈ 8.06 bags.
    const r = c.concreteMaterials(1, c.CONCRETE_MIXES.M20.ratio);
    expect(r.dry).toBeCloseTo(1.54, 12);
    expect(r.cementM3).toBeCloseTo(0.28, 12);
    expect(r.bags).toBeCloseTo(8.064, 3);
    expect(r.sandM3).toBeCloseTo(0.42, 12);
    expect(r.aggregateM3).toBeCloseTo(0.84, 12);
    expect(() => c.concreteMaterials(0, [1, 2, 4])).toThrow();
  });

  it("handles mortar", () => {
    const r = c.concreteMaterials(
      1,
      c.MORTAR_MIXES["1:6"].ratio,
      c.MORTAR_DRY_FACTOR,
    );
    expect(r.cementM3).toBeCloseTo(1.33 / 7, 12);
    expect(r.aggregateM3).toBe(0);
  });
});

describe("bricks, tiles, paint, roofing", () => {
  it("counts modular bricks (500 per m³)", () => {
    const r = c.bricks({
      lengthM: 10,
      heightM: 3,
      thickness: "full",
      brick: [190, 90, 90],
      jointMm: 10,
      wastagePercent: 5,
    });
    expect(r.wallVolume).toBeCloseTo(6, 10);
    expect(r.perM3).toBeCloseTo(500, 8);
    expect(r.count).toBeCloseTo(3000, 6);
    expect(r.withWastage).toBe(3150);
    expect(r.mortarWet).toBeCloseTo(6 - 3000 * 0.19 * 0.09 * 0.09, 8);
  });

  it("counts tiles and boxes", () => {
    const r = c.tiles({
      areaM2: 12,
      tileLengthM: 0.6,
      tileWidthM: 0.6,
      wastagePercent: 10,
      perBox: 4,
    });
    expect(r.exact).toBeCloseTo(33.333, 3);
    expect(r.count).toBe(37);
    expect(r.boxes).toBe(10);
    expect(
      c.tiles({
        areaM2: 1,
        tileLengthM: 0.5,
        tileWidthM: 0.5,
        wastagePercent: 0,
      }).count,
    ).toBe(4);
  });

  it("estimates paint", () => {
    expect(
      c.paint({
        wallArea: 50,
        openings: 5,
        ceiling: 15,
        coats: 2,
        coverage: 10,
      }).litres,
    ).toBe(12);
    expect(() =>
      c.paint({ wallArea: 5, openings: 6, ceiling: 0, coats: 1, coverage: 10 }),
    ).toThrow();
  });

  it("applies roof pitch", () => {
    expect(c.pitchAngleFromRise(12)).toBeCloseTo(45, 10);
    const r = c.roofArea(10, 8, 0.5, 45);
    expect(r.plan).toBe(99);
    expect(r.area).toBeCloseTo(99 * Math.SQRT2, 10);
  });
});

describe("steel and pipes", () => {
  it("matches the d²/162 rule", () => {
    expect(c.barKgPerMetre(12)).toBeCloseTo(144 / 162.2, 3);
    expect(c.barKgPerMetre(16)).toBeCloseTo(1.578, 3);
    expect(c.plateKg(1, 1, 10)).toBeCloseTo(78.5, 10);
    expect(c.tubeKgPerMetre(50, 5)).toBeCloseTo(5.549, 3);
    expect(() => c.tubeKgPerMetre(10, 5)).toThrow();
  });

  it("computes pipe volume", () => {
    expect(c.pipeVolumeM3(0.1, 10) * 1000).toBeCloseTo(78.54, 2);
  });
});

describe("electrical", () => {
  it("solves any pair", () => {
    const expected = { V: 12, I: 2, R: 6, P: 24 };
    const pairs: [keyof typeof expected, keyof typeof expected][] = [
      ["V", "I"],
      ["V", "R"],
      ["V", "P"],
      ["I", "R"],
      ["I", "P"],
      ["R", "P"],
    ];
    for (const [a, b] of pairs) {
      const r = c.solveElectrical({ [a]: expected[a], [b]: expected[b] });
      for (const k of ["V", "I", "R", "P"] as const)
        expect(r[k]).toBeCloseTo(expected[k], 10);
    }
    expect(() => c.solveElectrical({ V: 1 })).toThrow("two");
    expect(() => c.solveElectrical({ V: 0, I: 1 })).toThrow("Voltage");
  });

  it("computes energy cost", () => {
    expect(c.energyCost(1500, 8, 30, 7)).toEqual({ kwh: 360, cost: 2520 });
  });
});
