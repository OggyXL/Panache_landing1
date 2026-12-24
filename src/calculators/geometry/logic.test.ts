import { describe, expect, it } from "vitest";
import * as g from "./logic";

describe("plane shapes", () => {
  it("derives a circle from any measurement", () => {
    for (const given of [
      "radius",
      "diameter",
      "circumference",
      "area",
    ] as const) {
      const ref = g.circleFrom("radius", 5);
      const c = g.circleFrom(given, ref[given]);
      expect(c.radius).toBeCloseTo(5, 12);
    }
    expect(g.circleFrom("radius", 1).area).toBeCloseTo(Math.PI, 12);
  });

  it("handles squares and rectangles", () => {
    expect(g.rectangle(3, 4)).toEqual({ area: 12, perimeter: 14, diagonal: 5 });
    expect(g.squareFrom("diagonal", Math.SQRT2 * 3).side).toBeCloseTo(3, 12);
    expect(g.squareFrom("perimeter", 20).area).toBe(25);
  });

  it("solves triangles", () => {
    const t = g.triangleSSS(3, 4, 5);
    expect(t.area).toBeCloseTo(6, 12);
    expect(t.angles[2]).toBeCloseTo(90, 9);
    expect(t.type).toBe("Scalene, right");
    expect(g.triangleSSS(2, 2, 2).type).toBe("Equilateral, acute");
    expect(g.triangleSAS(3, 4, 90).c).toBeCloseTo(5, 12);
    expect(g.triangleBaseHeight(10, 4)).toBe(20);
    expect(() => g.triangleSSS(1, 2, 3)).toThrow("cannot form a triangle");
    expect(() => g.triangleSSS(1, 1, 5)).toThrow();
    expect(() => g.triangleSAS(1, 1, 180)).toThrow("between 0° and 180°");
  });

  it("handles other shapes", () => {
    expect(g.trapezoid(6, 10, 4).area).toBe(32);
    expect(g.trapezoid(6, 10, 4, [5, 5]).perimeter).toBe(26);
    // Circle as a special ellipse.
    expect(g.ellipse(2, 2).perimeter).toBeCloseTo(4 * Math.PI, 10);
    expect(g.sector(2, 90).area).toBeCloseTo(Math.PI, 12);
    const hex = g.regularPolygon(6, 2);
    expect(hex.area).toBeCloseTo(6 * Math.sqrt(3), 10);
    expect(hex.interiorAngle).toBe(120);
    expect(hex.diagonals).toBe(9);
    expect(g.regularPolygon(4, 3).area).toBeCloseTo(9, 10);
    expect(() => g.regularPolygon(2, 1)).toThrow("at least 3 sides");
  });
});

describe("solids", () => {
  it("computes volumes and surfaces", () => {
    expect(g.cube(3)).toMatchObject({ volume: 27, surface: 54 });
    expect(g.cuboid(2, 3, 4)).toMatchObject({ volume: 24, surface: 52 });
    const cyl = g.cylinder(2, 5);
    expect(cyl.volume).toBeCloseTo(20 * Math.PI, 10);
    expect(cyl.surface).toBeCloseTo(28 * Math.PI, 10);
    const co = g.cone(3, 4);
    expect(co.slant).toBe(5);
    expect(co.volume).toBeCloseTo(12 * Math.PI, 10);
    expect(co.surface).toBeCloseTo(24 * Math.PI, 10);
    const sp = g.sphere(3);
    expect(sp.volume).toBeCloseTo(36 * Math.PI, 10);
    expect(g.sphereRadiusFromVolume(sp.volume)).toBeCloseTo(3, 10);
    expect(g.sphereRadiusFromSurface(sp.surface)).toBeCloseTo(3, 10);
    expect(g.hemisphere(3).surface).toBeCloseTo(27 * Math.PI, 10);
    expect(g.squarePyramid(6, 4)).toMatchObject({
      volume: 48,
      slantHeight: 5,
      surface: 96,
    });
    expect(g.triangularPrism(3, 4, 5, 10).volume).toBeCloseTo(60, 10);
  });
});

describe("coordinates", () => {
  it("applies Pythagoras", () => {
    expect(g.pythagorasHypotenuse(5, 12)).toBe(13);
    expect(g.pythagorasLeg(13, 5)).toBe(12);
    expect(() => g.pythagorasLeg(5, 5)).toThrow("longer");
  });

  it("finds slopes, including vertical lines", () => {
    const s = g.slope(1, 2, 3, 6);
    expect(s).toMatchObject({ vertical: false, slope: 2, intercept: 0 });
    expect(g.slope(2, 1, 2, 5)).toMatchObject({ vertical: true, x: 2 });
    expect(
      g.slope(0, 0, 1, 1).vertical ? 0 : g.slope(0, 0, 1, 1),
    ).toMatchObject({ angle: 45 });
    expect(() => g.slope(1, 1, 1, 1)).toThrow("different");
  });

  it("measures distances", () => {
    expect(g.distance2D(0, 0, 3, 4)).toMatchObject({
      distance: 5,
      midpoint: [1.5, 2],
    });
    expect(g.distance3D([0, 0, 0], [1, 2, 2]).distance).toBe(3);
  });
});
