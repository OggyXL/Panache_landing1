/** Health and fitness estimates. All functions use metric units (kg, cm). */

export type Sex = "male" | "female";

export const LB = 0.45359237;
export const INCH = 2.54;

export const lbToKg = (lb: number) => lb * LB;
export const kgToLb = (kg: number) => kg / LB;
export const feetInchesToCm = (ft: number, inch: number) =>
  (ft * 12 + inch) * INCH;
export const cmToFeetInches = (cm: number) => {
  const total = cm / INCH;
  let ft = Math.floor(total / 12);
  let inch = Math.round((total - ft * 12) * 10) / 10;
  if (inch >= 12) {
    ft += 1;
    inch -= 12;
  }
  return { ft, inch };
};

// ---- BMI ------------------------------------------------------------------

export const bmi = (kg: number, cm: number) => kg / (cm / 100) ** 2;

/** WHO adult BMI categories. */
export function bmiCategory(value: number): string {
  if (value < 16) return "Underweight (severe thinness)";
  if (value < 17) return "Underweight (moderate thinness)";
  if (value < 18.5) return "Underweight (mild thinness)";
  if (value < 25) return "Normal weight";
  if (value < 30) return "Overweight (pre-obese)";
  if (value < 35) return "Obese (class I)";
  if (value < 40) return "Obese (class II)";
  return "Obese (class III)";
}

/** Weight range for a BMI range at a given height. */
export const weightForBmi = (bmiValue: number, cm: number) =>
  bmiValue * (cm / 100) ** 2;

// ---- Energy ---------------------------------------------------------------

/** Mifflin-St Jeor resting energy, kcal/day. */
export function bmrMifflin(sex: Sex, kg: number, cm: number, age: number) {
  return 10 * kg + 6.25 * cm - 5 * age + (sex === "male" ? 5 : -161);
}

/** Revised Harris-Benedict (Roza & Shizgal, 1984), kcal/day. */
export function bmrHarrisBenedict(
  sex: Sex,
  kg: number,
  cm: number,
  age: number,
) {
  return sex === "male"
    ? 88.362 + 13.397 * kg + 4.799 * cm - 5.677 * age
    : 447.593 + 9.247 * kg + 3.098 * cm - 4.33 * age;
}

/** Katch-McArdle, using lean body mass. */
export const bmrKatch = (kg: number, bodyFatPercent: number) =>
  370 + 21.6 * kg * (1 - bodyFatPercent / 100);

export const activityLevels = [
  { value: "1.2", label: "Sedentary (little or no exercise)" },
  { value: "1.375", label: "Lightly active (1–3 days a week)" },
  { value: "1.55", label: "Moderately active (3–5 days a week)" },
  { value: "1.725", label: "Very active (6–7 days a week)" },
  { value: "1.9", label: "Extra active (physical job or twice a day)" },
];

export const goals = [
  { value: "0", label: "Maintain weight" },
  { value: "-250", label: "Mild weight loss (about 0.25 kg a week)" },
  { value: "-500", label: "Weight loss (about 0.5 kg a week)" },
  { value: "250", label: "Mild weight gain (about 0.25 kg a week)" },
  { value: "500", label: "Weight gain (about 0.5 kg a week)" },
];

/** Commonly cited minimum daily intake without medical supervision. */
export const minimumCalories = (sex: Sex) => (sex === "male" ? 1500 : 1200);

// ---- Body composition -------------------------------------------------------

/** Ideal body weight formulas (kg) for height in cm. Defined from 5 ft (152.4 cm). */
export function idealWeights(sex: Sex, cm: number) {
  const over = cm / INCH - 60; // inches over 5 ft
  const m = sex === "male";
  return {
    devine: (m ? 50 : 45.5) + 2.3 * over,
    robinson: m ? 52 + 1.9 * over : 49 + 1.7 * over,
    miller: m ? 56.2 + 1.41 * over : 53.1 + 1.36 * over,
    hamwi: (m ? 48 : 45.5) + (m ? 2.7 : 2.2) * over,
  };
}

/** U.S. Navy circumference method (measurements in cm). */
export function navyBodyFat(
  sex: Sex,
  cm: number,
  waist: number,
  neck: number,
  hip?: number,
) {
  if (sex === "male") {
    if (waist <= neck)
      throw new Error("Waist must be larger than neck for this formula");
    return (
      495 /
        (1.0324 -
          0.19077 * Math.log10(waist - neck) +
          0.15456 * Math.log10(cm)) -
      450
    );
  }
  if (hip === undefined)
    throw new Error("Hip measurement is required for women");
  if (waist + hip <= neck)
    throw new Error("Waist plus hip must be larger than neck");
  return (
    495 /
      (1.29579 -
        0.35004 * Math.log10(waist + hip - neck) +
        0.221 * Math.log10(cm)) -
    450
  );
}

/** American Council on Exercise body-fat categories. */
export function bodyFatCategory(sex: Sex, pct: number): string {
  const [essential, athletes, fitness, average] =
    sex === "male" ? [6, 14, 18, 25] : [14, 21, 25, 32];
  if (pct < essential) return "Below essential fat";
  if (pct < athletes) return "Athletes";
  if (pct < fitness) return "Fitness";
  if (pct < average) return "Average";
  return "Above average (obese range)";
}

/** Waist-to-height ratio with the NICE (2022) adult categories. */
export function waistToHeight(waist: number, height: number) {
  const ratio = waist / height;
  const category =
    ratio < 0.4
      ? "Below 0.4: may indicate underweight; check with a professional"
      : ratio < 0.5
        ? "Healthy (0.4 to 0.49)"
        : ratio < 0.6
          ? "Increased health risk (0.5 to 0.59)"
          : "High health risk (0.6 or more)";
  return { ratio, category };
}

// ---- Nutrition ----------------------------------------------------------------

/** Daily fluid estimate: 30–35 ml per kg plus ~500 ml per hour of exercise. */
export function waterIntake(kg: number, exerciseMinutes: number) {
  const extra = (exerciseMinutes / 60) * 500;
  return {
    low: (kg * 30 + extra) / 1000,
    high: (kg * 35 + extra) / 1000,
    extra: extra / 1000,
  };
}

export const proteinGoals = [
  { value: "0.8-0.8", label: "Minimum for adults (RDA, 0.8 g/kg)" },
  { value: "1.0-1.2", label: "Older adults, 65+ (1.0–1.2 g/kg)" },
  { value: "1.2-1.6", label: "Regular exercise (1.2–1.6 g/kg)" },
  { value: "1.6-2.2", label: "Strength training / muscle gain (1.6–2.2 g/kg)" },
];

export function proteinRange(kg: number, goal: string) {
  const [lo, hi] = goal.split("-").map(Number);
  return { low: kg * lo, high: kg * hi, lo, hi };
}

export const macroSplits: Record<
  string,
  { label: string; protein: number; carbs: number; fat: number }
> = {
  balanced: {
    label: "Balanced (30% protein, 40% carbs, 30% fat)",
    protein: 30,
    carbs: 40,
    fat: 30,
  },
  "high-carb": {
    label: "Higher carb (20 / 55 / 25)",
    protein: 20,
    carbs: 55,
    fat: 25,
  },
  "high-protein": {
    label: "High protein (40 / 30 / 30)",
    protein: 40,
    carbs: 30,
    fat: 30,
  },
  "low-carb": {
    label: "Low carb (30 / 15 / 55)",
    protein: 30,
    carbs: 15,
    fat: 55,
  },
};

/** Grams of each macronutrient for a calorie target (4/4/9 kcal per gram). */
export function macros(
  calories: number,
  split: { protein: number; carbs: number; fat: number },
) {
  if (Math.abs(split.protein + split.carbs + split.fat - 100) > 1e-9)
    throw new Error("Protein, carbs and fat must add up to 100%");
  return {
    protein: (calories * split.protein) / 100 / 4,
    carbs: (calories * split.carbs) / 100 / 4,
    fat: (calories * split.fat) / 100 / 9,
  };
}

// ---- Heart rate ------------------------------------------------------------------

export function heartRateZones(age: number, resting?: number) {
  const max = 220 - age;
  const tanaka = 208 - 0.7 * age;
  if (resting !== undefined && resting >= max)
    throw new Error("Resting heart rate must be below your maximum heart rate");
  const reserve = resting !== undefined ? max - resting : undefined;
  const target = (pct: number) =>
    reserve !== undefined ? resting! + reserve * pct : max * pct;
  const zones = [
    { name: "Zone 1 – very light (recovery)", from: 0.5, to: 0.6 },
    { name: "Zone 2 – light (endurance)", from: 0.6, to: 0.7 },
    { name: "Zone 3 – moderate (aerobic)", from: 0.7, to: 0.8 },
    { name: "Zone 4 – hard (threshold)", from: 0.8, to: 0.9 },
    { name: "Zone 5 – maximum", from: 0.9, to: 1 },
  ].map((z) => ({ ...z, low: target(z.from), high: target(z.to) }));
  return {
    max,
    tanaka,
    zones,
    method: reserve !== undefined ? "karvonen" : "percent-max",
  };
}
