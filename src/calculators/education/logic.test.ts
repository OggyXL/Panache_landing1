import { describe, expect, it } from "vitest";
import * as e from "./logic";

describe("grades", () => {
  it("maps percentages to grades on each scale", () => {
    const ten = e.getScale("10-point");
    expect(e.gradeFor(92, ten).letter).toBe("O");
    expect(e.gradeFor(80, ten).letter).toBe("A+");
    expect(e.gradeFor(39.9, ten).letter).toBe("F");
    const four = e.getScale("4-point");
    expect(e.gradeFor(91, four)).toMatchObject({ letter: "A−", points: 3.7 });
    expect(e.gradeFor(64, four).letter).toBe("F");
    expect(() => e.gradeFor(101, ten)).toThrow();
  });

  it("computes credit-weighted GPA", () => {
    const r = e.weightedAverage([
      { value: 9, weight: 4 },
      { value: 8, weight: 3 },
      { value: 10, weight: 2 },
    ]);
    expect(r.average).toBeCloseTo(80 / 9, 12);
    expect(() => e.weightedAverage([])).toThrow();
    expect(() => e.weightedAverage([{ value: 9, weight: 0 }])).toThrow(
      "greater than 0",
    );
  });
});

describe("CGPA conversion", () => {
  it("converts both ways with each method", () => {
    expect(e.cgpaToPercentage(8.4, "cbse")).toBeCloseTo(79.8, 10);
    expect(e.cgpaToPercentage(8.4, "aicte")).toBeCloseTo(76.5, 10);
    expect(e.cgpaToPercentage(8.4, "custom", 9)).toBeCloseTo(75.6, 10);
    expect(e.percentageToCgpa(79.8, "cbse")).toBeCloseTo(8.4, 10);
    expect(e.percentageToCgpa(76.5, "aicte")).toBeCloseTo(8.4, 10);
    expect(e.cgpaToPercentage(0.5, "aicte")).toBe(0);
    expect(e.percentageToCgpa(100, "cbse")).toBe(10);
  });
});

describe("attendance", () => {
  it("counts classes that can be missed", () => {
    const r = e.attendance(45, 50, 75);
    expect(r.percent).toBe(90);
    expect(r.canMiss).toBe(10); // 45 / 60 = 75%
    expect(r.mustAttend).toBe(0);
  });

  it("counts classes needed to recover", () => {
    const r = e.attendance(30, 50, 75);
    expect(r.meets).toBe(false);
    expect(r.mustAttend).toBe(30); // 60 / 80 = 75%
    expect(e.attendance(3, 4, 75)).toMatchObject({
      canMiss: 0,
      mustAttend: 0,
      meets: true,
    });
    expect(() => e.attendance(5, 4, 75)).toThrow("cannot exceed");
  });

  it("finds the best possible attendance", () => {
    expect(e.bestPossibleAttendance(30, 50, 10)).toBeCloseTo(66.667, 3);
  });
});

describe("planning", () => {
  it("finds the final exam score needed", () => {
    expect(e.requiredFinalScore(80, 40, 85)).toBeCloseTo(92.5, 10);
    expect(e.requiredFinalScore(90, 50, 80)).toBe(70);
  });

  it("builds a study plan", () => {
    const r = e.studyPlan({
      topics: 20,
      hoursPerTopic: 3,
      days: 30,
      revisionPercent: 25,
      restDays: 5,
    });
    expect(r.total).toBe(75);
    expect(r.perDay).toBe(3);
    expect(() =>
      e.studyPlan({
        topics: 1,
        hoursPerTopic: 1,
        days: 2,
        revisionPercent: 0,
        restDays: 2,
      }),
    ).toThrow();
  });
});
