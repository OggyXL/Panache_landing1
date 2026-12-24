import { describe, expect, it } from "vitest";
import * as h from "./logic";

describe("units", () => {
  it("converts imperial measurements", () => {
    expect(h.lbToKg(154)).toBeCloseTo(69.853, 3);
    expect(h.feetInchesToCm(5, 10)).toBeCloseTo(177.8, 10);
    expect(h.cmToFeetInches(177.8)).toEqual({ ft: 5, inch: 10 });
    expect(h.cmToFeetInches(182.8)).toEqual({ ft: 6, inch: 0 });
  });
});

describe("BMI", () => {
  it("computes BMI and WHO categories", () => {
    expect(h.bmi(70, 175)).toBeCloseTo(22.857, 3);
    expect(h.bmiCategory(18.49)).toMatch(/^Underweight/);
    expect(h.bmiCategory(18.5)).toBe("Normal weight");
    expect(h.bmiCategory(25)).toBe("Overweight (pre-obese)");
    expect(h.bmiCategory(30)).toBe("Obese (class I)");
    expect(h.bmiCategory(40)).toBe("Obese (class III)");
    expect(h.weightForBmi(18.5, 175)).toBeCloseTo(56.656, 3);
  });
});

describe("energy", () => {
  it("matches Mifflin-St Jeor", () => {
    expect(h.bmrMifflin("male", 70, 175, 30)).toBeCloseTo(1648.75, 10);
    expect(h.bmrMifflin("female", 60, 165, 25)).toBeCloseTo(1345.25, 10);
  });

  it("matches revised Harris-Benedict and Katch-McArdle", () => {
    expect(h.bmrHarrisBenedict("male", 70, 175, 30)).toBeCloseTo(1695.667, 3);
    expect(h.bmrKatch(70, 20)).toBeCloseTo(1579.6, 10);
  });
});

describe("body composition", () => {
  it("computes ideal weights", () => {
    const w = h.idealWeights("male", h.feetInchesToCm(5, 10));
    expect(w.devine).toBeCloseTo(73, 10);
    expect(w.robinson).toBeCloseTo(71, 10);
    expect(w.miller).toBeCloseTo(70.3, 10);
    expect(w.hamwi).toBeCloseTo(75, 10);
  });

  it("matches the US Navy formula", () => {
    // Worked by hand: 495 ÷ (1.0324 − 0.19077·log10(47) + 0.15456·log10(178)) − 450.
    expect(h.navyBodyFat("male", 178, 85, 38)).toBeCloseTo(16.44, 2);
    // 495 ÷ (1.29579 − 0.35004·log10(137) + 0.221·log10(165)) − 450.
    expect(h.navyBodyFat("female", 165, 75, 33, 95)).toBeCloseTo(26.92, 1);
    expect(() => h.navyBodyFat("female", 165, 75, 33)).toThrow("Hip");
    expect(() => h.navyBodyFat("male", 178, 38, 40)).toThrow("Waist");
    expect(h.bodyFatCategory("male", 17)).toBe("Fitness");
    expect(h.bodyFatCategory("female", 33)).toMatch(/^Above/);
  });

  it("classifies waist-to-height ratio", () => {
    expect(h.waistToHeight(80, 175).category).toMatch(/^Healthy/);
    expect(h.waistToHeight(90, 175).category).toMatch(/^Increased/);
    expect(h.waistToHeight(110, 175).category).toMatch(/^High/);
  });
});

describe("nutrition", () => {
  it("estimates water and protein", () => {
    const w = h.waterIntake(70, 60);
    expect(w.low).toBeCloseTo(2.6, 10);
    expect(w.high).toBeCloseTo(2.95, 10);
    expect(h.proteinRange(70, "1.6-2.2")).toMatchObject({
      low: 112,
      high: 154,
    });
  });

  it("splits macros", () => {
    const m = h.macros(2000, h.macroSplits.balanced);
    expect(m.protein).toBe(150);
    expect(m.carbs).toBe(200);
    expect(m.fat).toBeCloseTo(66.667, 3);
    expect(() => h.macros(2000, { protein: 50, carbs: 50, fat: 10 })).toThrow(
      "100%",
    );
  });
});

describe("heart rate", () => {
  it("uses % of max without resting HR", () => {
    const r = h.heartRateZones(40);
    expect(r.max).toBe(180);
    expect(r.zones[2].low).toBeCloseTo(126, 10);
    expect(r.zones[2].high).toBeCloseTo(144, 10);
  });

  it("uses Karvonen with resting HR", () => {
    const r = h.heartRateZones(40, 60);
    expect(r.method).toBe("karvonen");
    expect(r.zones[2].low).toBeCloseTo(144, 10); // 60 + 120 × 0.7
    expect(() => h.heartRateZones(40, 190)).toThrow();
  });
});
