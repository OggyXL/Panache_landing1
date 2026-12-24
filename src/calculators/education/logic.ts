/** Grades, GPA/CGPA, attendance and exam planning. */

export interface GradeScale {
  id: string;
  label: string;
  max: number;
  /** Letter grades with grade points and minimum percentage. */
  grades: { letter: string; points: number; minPercent: number }[];
}

export const GRADE_SCALES: GradeScale[] = [
  {
    id: "10-point",
    label: "10-point scale (O, A+, A … common in India)",
    max: 10,
    grades: [
      { letter: "O", points: 10, minPercent: 90 },
      { letter: "A+", points: 9, minPercent: 80 },
      { letter: "A", points: 8, minPercent: 70 },
      { letter: "B+", points: 7, minPercent: 60 },
      { letter: "B", points: 6, minPercent: 50 },
      { letter: "C", points: 5, minPercent: 45 },
      { letter: "P", points: 4, minPercent: 40 },
      { letter: "F", points: 0, minPercent: 0 },
    ],
  },
  {
    id: "4-point",
    label: "4.0 scale (A, A−, B+ … common in the US)",
    max: 4,
    grades: [
      { letter: "A+", points: 4, minPercent: 97 },
      { letter: "A", points: 4, minPercent: 93 },
      { letter: "A−", points: 3.7, minPercent: 90 },
      { letter: "B+", points: 3.3, minPercent: 87 },
      { letter: "B", points: 3, minPercent: 83 },
      { letter: "B−", points: 2.7, minPercent: 80 },
      { letter: "C+", points: 2.3, minPercent: 77 },
      { letter: "C", points: 2, minPercent: 73 },
      { letter: "C−", points: 1.7, minPercent: 70 },
      { letter: "D+", points: 1.3, minPercent: 67 },
      { letter: "D", points: 1, minPercent: 65 },
      { letter: "F", points: 0, minPercent: 0 },
    ],
  },
];

export const getScale = (id: string) =>
  GRADE_SCALES.find((s) => s.id === id) ?? GRADE_SCALES[0];

export function gradeFor(percent: number, scale: GradeScale) {
  if (percent < 0 || percent > 100)
    throw new Error("Percentage must be between 0 and 100");
  return (
    scale.grades.find((g) => percent >= g.minPercent) ??
    scale.grades[scale.grades.length - 1]
  );
}

/** Credit-weighted average: Σ(credits × points) ÷ Σ credits. */
export function weightedAverage(items: { value: number; weight: number }[]) {
  if (items.length === 0) throw new Error("Add at least one row");
  if (items.some((i) => i.weight < 0))
    throw new Error("Weights cannot be negative");
  const totalWeight = items.reduce((s, i) => s + i.weight, 0);
  if (totalWeight <= 0) throw new Error("Total weight must be greater than 0");
  const weighted = items.reduce((s, i) => s + i.value * i.weight, 0);
  return { average: weighted / totalWeight, totalWeight, weighted };
}

export type CgpaMethod = "cbse" | "aicte" | "times10" | "custom";

export const CGPA_METHODS: { value: CgpaMethod; label: string }[] = [
  { value: "cbse", label: "CBSE: CGPA × 9.5" },
  { value: "aicte", label: "AICTE: (CGPA − 0.75) × 10" },
  { value: "times10", label: "Simple: CGPA × 10" },
  { value: "custom", label: "Custom multiplier" },
];

export function cgpaToPercentage(
  cgpa: number,
  method: CgpaMethod,
  multiplier = 9.5,
) {
  const pct =
    method === "cbse"
      ? cgpa * 9.5
      : method === "aicte"
        ? (cgpa - 0.75) * 10
        : method === "times10"
          ? cgpa * 10
          : cgpa * multiplier;
  return Math.min(100, Math.max(0, pct));
}

export function percentageToCgpa(
  percent: number,
  method: CgpaMethod,
  multiplier = 9.5,
) {
  const cgpa =
    method === "cbse"
      ? percent / 9.5
      : method === "aicte"
        ? percent / 10 + 0.75
        : method === "times10"
          ? percent / 10
          : percent / multiplier;
  return Math.min(10, Math.max(0, cgpa));
}

export function attendance(attended: number, total: number, required: number) {
  if (!(total > 0)) throw new Error("Total classes must be greater than 0");
  if (attended > total)
    throw new Error("Classes attended cannot exceed total classes");
  if (!(required > 0 && required < 100))
    throw new Error("Required attendance must be between 0% and 100%");
  const percent = (attended / total) * 100;
  // Classes that can be missed while staying at or above the requirement.
  const canMiss = Math.max(
    0,
    Math.floor((attended * 100 - required * total) / required + 1e-9),
  );
  // Consecutive classes to attend to reach the requirement.
  const mustAttend = Math.max(
    0,
    Math.ceil((required * total - attended * 100) / (100 - required) - 1e-9),
  );
  return { percent, canMiss, mustAttend, meets: percent >= required - 1e-9 };
}

/** Best possible attendance if every remaining class is attended. */
export const bestPossibleAttendance = (
  attended: number,
  total: number,
  remaining: number,
) => ((attended + remaining) / (total + remaining)) * 100;

/** Score needed in the final exam to reach a target overall grade. */
export function requiredFinalScore(
  current: number,
  finalWeight: number,
  target: number,
) {
  if (!(finalWeight > 0 && finalWeight <= 100))
    throw new Error("Final exam weight must be between 0% and 100%");
  const w = finalWeight / 100;
  return (target - current * (1 - w)) / w;
}

export function studyPlan(opts: {
  topics: number;
  hoursPerTopic: number;
  days: number;
  revisionPercent: number;
  restDays: number;
}) {
  const { topics, hoursPerTopic, days, revisionPercent, restDays } = opts;
  const studyDays = days - restDays;
  if (studyDays <= 0)
    throw new Error("Rest days must be fewer than the days available");
  const learning = topics * hoursPerTopic;
  const revision = (learning * revisionPercent) / 100;
  const total = learning + revision;
  return {
    learning,
    revision,
    total,
    studyDays,
    perDay: total / studyDays,
    topicsPerDay: topics / studyDays,
  };
}
