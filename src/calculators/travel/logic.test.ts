import { describe, expect, it } from "vitest";
import * as t from "./logic";

describe("haversine", () => {
  it("measures Delhi to Mumbai", () => {
    // Delhi (28.6139, 77.2090) → Mumbai (19.0760, 72.8777) ≈ 1,148 km.
    const d = t.haversine(28.6139, 77.209, 19.076, 72.8777);
    expect(d.km).toBeGreaterThan(1145);
    expect(d.km).toBeLessThan(1152);
    expect(t.compassPoint(d.bearing)).toBe("SSW");
  });

  it("is a quarter circumference from the equator to the pole", () => {
    const d = t.haversine(0, 0, 90, 0);
    expect(d.km).toBeCloseTo((Math.PI / 2) * t.EARTH_RADIUS_KM, 6);
    expect(d.bearing).toBeCloseTo(0, 9);
  });

  it("handles the antimeridian and identical points", () => {
    const d = t.haversine(0, 179, 0, -179);
    expect(d.km).toBeCloseTo(2 * (Math.PI / 180) * t.EARTH_RADIUS_KM, 6);
    expect(Math.abs(d.midpoint[1])).toBeCloseTo(180, 6);
    expect(t.haversine(10, 10, 10, 10).km).toBe(0);
  });

  it("validates ranges", () => {
    expect(() => t.haversine(91, 0, 0, 0)).toThrow("Latitude");
    expect(() => t.haversine(0, 181, 0, 0)).toThrow("Longitude");
  });
});

describe("speed and fuel", () => {
  it("computes speed and efficiency", () => {
    expect(t.speed(150, t.toHours(2, 30))).toBe(60);
    expect(() => t.speed(1, 0)).toThrow();
    const e = t.efficiency(450, 30);
    expect(e.kmPerLitre).toBe(15);
    expect(e.litresPer100km).toBeCloseTo(6.6667, 4);
    expect(e.mpgUS).toBeCloseTo(35.28, 2);
  });

  it("totals a trip", () => {
    const r = t.tripCost({
      distanceKm: 300,
      kmPerLitre: 15,
      pricePerLitre: 100,
      tolls: 250,
      other: 500,
      people: 4,
      roundTrip: true,
    });
    expect(r.distance).toBe(600);
    expect(r.litres).toBe(40);
    expect(r.fuel).toBe(4000);
    expect(r.total).toBe(5000);
    expect(r.perPerson).toBe(1250);
  });
});

describe("pace", () => {
  it("computes pace and predictions", () => {
    expect(t.pace(t.toHours(0, 50), 10)).toBe(5);
    expect(t.riegel(t.toHours(0, 25), 5, 5)).toBeCloseTo(25 / 60, 12);
    // 25 min 5K → about 52:06 for 10K.
    expect(t.riegel(25 / 60, 5, 10) * 60).toBeCloseTo(52.12, 1);
  });
});
