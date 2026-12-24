import { num } from "../formula/format";
import type { FormulaSpec, InputSpec } from "../formula/types";
import { ensure, single } from "../formula/types";
import * as e from "./logic";

const methodInput: InputSpec = {
  id: "method",
  label: "Conversion formula",
  kind: "select",
  default: "cbse",
  options: e.CGPA_METHODS,
};
const multiplierInput: InputSpec = {
  id: "multiplier",
  label: "Custom multiplier",
  min: 0,
  exclusiveMin: true,
  max: 20,
  optional: true,
  hint: "Only used with “Custom multiplier”. Check your university's rule.",
};
const scaleInput: InputSpec = {
  id: "scale",
  label: "Grading scale",
  kind: "select",
  default: "10-point",
  options: e.GRADE_SCALES.map((s) => ({ value: s.id, label: s.label })),
};

const attendanceInputs: InputSpec[] = [
  {
    id: "attended",
    label: "Classes attended",
    min: 0,
    integer: true,
    placeholder: "45",
  },
  {
    id: "total",
    label: "Total classes held",
    min: 1,
    integer: true,
    placeholder: "60",
  },
  {
    id: "required",
    label: "Required attendance",
    suffix: "%",
    min: 1,
    max: 99,
    default: "75",
  },
];

function multiplierFor(method: string, multiplier: number | undefined) {
  ensure(
    method !== "custom" || multiplier !== undefined,
    "multiplier",
    "Enter your university's multiplier",
  );
  return multiplier ?? 9.5;
}

export const educationSpecs: Record<string, FormulaSpec> = {
  "cgpa-to-percentage-calculator": single(
    "CGPA to Percentage",
    [
      {
        id: "cgpa",
        label: "CGPA (out of 10)",
        min: 0,
        max: 10,
        placeholder: "8.4",
      },
      methodInput,
      multiplierInput,
    ],
    ({ cgpa, multiplier }, { method }) => {
      const m = multiplierFor(method, multiplier);
      const pct = e.cgpaToPercentage(cgpa, method as e.CgpaMethod, m);
      return {
        rows: [
          { label: "Percentage", value: `${num(pct, 2)}%`, primary: true },
          ...e.CGPA_METHODS.filter(
            (x) => x.value !== method && x.value !== "custom",
          ).map((x) => ({
            label: x.label,
            value: `${num(e.cgpaToPercentage(cgpa, x.value), 2)}%`,
          })),
        ],
        steps: [
          `${e.CGPA_METHODS.find((x) => x.value === method)!
            .label.replace("CGPA", num(cgpa))
            .replace(
              "Custom multiplier",
              `${num(cgpa)} × ${num(m)}`,
            )} = ${num(pct, 2)}%`,
        ],
        note: "Different boards and universities use different formulas. Use the one printed on your mark sheet or in your university's rules.",
      };
    },
    { cgpa: "8.4", method: "cbse", multiplier: "" },
  ),
  "percentage-to-cgpa-calculator": single(
    "Percentage to CGPA",
    [
      {
        id: "pct",
        label: "Percentage",
        suffix: "%",
        min: 0,
        max: 100,
        placeholder: "80",
      },
      methodInput,
      multiplierInput,
    ],
    ({ pct, multiplier }, { method }) => {
      const m = multiplierFor(method, multiplier);
      const cgpa = e.percentageToCgpa(pct, method as e.CgpaMethod, m);
      return {
        rows: [
          { label: "CGPA (out of 10)", value: num(cgpa, 2), primary: true },
          ...e.CGPA_METHODS.filter(
            (x) => x.value !== method && x.value !== "custom",
          ).map((x) => ({
            label: x.label
              .replace("CGPA ×", "÷")
              .replace("(CGPA − 0.75) × 10", "% ÷ 10 + 0.75"),
            value: num(e.percentageToCgpa(pct, x.value), 2),
          })),
        ],
        steps: [
          method === "aicte"
            ? `CGPA = ${num(pct)} ÷ 10 + 0.75 = ${num(cgpa, 2)}`
            : `CGPA = ${num(pct)} ÷ ${method === "cbse" ? "9.5" : method === "times10" ? "10" : num(m)} = ${num(cgpa, 2)}`,
        ],
        note: "Different boards and universities use different formulas. Results are capped at 10.",
      };
    },
    { pct: "80", method: "cbse", multiplier: "" },
  ),
  "grade-calculator": single(
    "Grade Calculator",
    [
      { id: "obtained", label: "Marks obtained", min: 0, placeholder: "78" },
      {
        id: "max",
        label: "Maximum marks",
        min: 0,
        exclusiveMin: true,
        default: "100",
      },
      scaleInput,
    ],
    ({ obtained, max }, { scale }) => {
      ensure(
        obtained <= max,
        "obtained",
        "Marks obtained cannot exceed maximum marks",
      );
      const s = e.getScale(scale);
      const pct = (obtained / max) * 100;
      const g = e.gradeFor(pct, s);
      const next = s.grades
        .slice()
        .reverse()
        .find((x) => x.minPercent > pct);
      return {
        rows: [
          { label: "Grade", value: g.letter, primary: true },
          { label: "Percentage", value: `${num(pct, 2)}%` },
          { label: "Grade points", value: `${g.points} / ${s.max}` },
          ...(next
            ? [
                {
                  label: `Marks needed for ${next.letter}`,
                  value: num(
                    Math.ceil(((next.minPercent * max) / 100) * 100) / 100,
                    2,
                  ),
                },
              ]
            : []),
        ],
        steps: [
          `Percentage = ${num(obtained)} ÷ ${num(max)} × 100 = ${num(pct, 2)}%`,
          `${g.letter} needs at least ${g.minPercent}%`,
        ],
        table: {
          caption: `Grade boundaries (${s.label})`,
          headers: ["Grade", "Minimum %", "Points"],
          rows: s.grades.map((x) => [
            x.letter,
            `${x.minPercent}%`,
            String(x.points),
          ]),
        },
        note: "Boundaries differ between schools and universities; these are common defaults.",
      };
    },
    { obtained: "78", max: "100", scale: "10-point" },
  ),
  "attendance-calculator": single(
    "Attendance Calculator",
    attendanceInputs,
    ({ attended, total, required }) => {
      ensure(
        attended <= total,
        "attended",
        "Classes attended cannot exceed total classes",
      );
      const r = e.attendance(attended, total, required);
      return {
        rows: [
          {
            label: "Attendance",
            value: `${num(r.percent, 2)}%`,
            primary: true,
          },
          r.meets
            ? {
                label: `Classes you can miss and stay at ${required}%`,
                value: String(r.canMiss),
              }
            : {
                label: `Classes to attend in a row to reach ${required}%`,
                value: String(r.mustAttend),
              },
          { label: "Classes missed so far", value: String(total - attended) },
        ],
        steps: [
          `Attendance = ${attended} ÷ ${total} × 100 = ${num(r.percent, 2)}%`,
          r.meets
            ? `Largest x with ${attended} ÷ (${total} + x) ≥ ${required}% is ${r.canMiss}`
            : `Smallest x with (${attended} + x) ÷ (${total} + x) ≥ ${required}% is ${r.mustAttend}`,
        ],
      };
    },
    { attended: "45", total: "60", required: "75" },
  ),
  "required-attendance-calculator": single(
    "Required Attendance Calculator",
    [
      ...attendanceInputs,
      {
        id: "remaining",
        label: "Classes left this term",
        min: 0,
        integer: true,
        optional: true,
      },
    ],
    ({ attended, total, required, remaining }) => {
      ensure(
        attended <= total,
        "attended",
        "Classes attended cannot exceed total classes",
      );
      const r = e.attendance(attended, total, required);
      const rows = [
        {
          label: `Classes needed to reach ${required}%`,
          value: r.meets ? "0 (already met)" : String(r.mustAttend),
          primary: true,
        },
        { label: "Current attendance", value: `${num(r.percent, 2)}%` },
      ];
      let note: string | undefined;
      if (remaining !== undefined) {
        const best = e.bestPossibleAttendance(attended, total, remaining);
        rows.push({
          label: "Best possible by end of term",
          value: `${num(best, 2)}%`,
          primary: false,
        });
        if (!r.meets && r.mustAttend > remaining)
          note = `Even attending all ${remaining} remaining classes gives ${num(best, 2)}%, below ${required}%. Speak to your institution about condonation rules.`;
        else if (r.meets) {
          const missable = Math.floor(
            ((attended + remaining) * 100 - required * (total + remaining)) /
              100 +
              1e-9,
          );
          rows.push({
            label: "Remaining classes you can miss",
            value: String(Math.max(0, Math.min(remaining, missable))),
            primary: false,
          });
        }
      }
      return {
        rows,
        steps: [
          `Solve (${attended} + x) ÷ (${total} + x) ≥ ${required} ÷ 100 for x`,
          `x = ⌈(${required} × ${total} − 100 × ${attended}) ÷ (100 − ${required})⌉`,
        ],
        note,
      };
    },
    { attended: "30", total: "50", required: "75", remaining: "40" },
  ),
  "exam-score-calculator": single(
    "Exam Score Calculator",
    [
      {
        id: "current",
        label: "Current grade",
        suffix: "%",
        min: 0,
        max: 100,
        placeholder: "78",
      },
      {
        id: "weight",
        label: "Final exam weight",
        suffix: "%",
        min: 0,
        exclusiveMin: true,
        max: 100,
        placeholder: "40",
      },
      {
        id: "target",
        label: "Grade you want",
        suffix: "%",
        min: 0,
        max: 100,
        placeholder: "85",
      },
    ],
    ({ current, weight, target }) => {
      const need = e.requiredFinalScore(current, weight, target);
      return {
        rows: [
          {
            label: "Score needed in the final",
            value: `${num(need, 2)}%`,
            primary: true,
          },
          {
            label: "If you score 100%",
            value: `${num(current * (1 - weight / 100) + weight, 2)}% overall`,
          },
          {
            label: "If you score 0%",
            value: `${num(current * (1 - weight / 100), 2)}% overall`,
          },
        ],
        steps: [
          `Needed = (target − current × (1 − w)) ÷ w`,
          `= (${num(target)} − ${num(current)} × ${num(1 - weight / 100, 4)}) ÷ ${num(weight / 100, 4)} = ${num(need, 2)}%`,
        ],
        note:
          need > 100
            ? "The target is out of reach even with a perfect final score."
            : need <= 0
              ? "You have already secured this grade, whatever the final score."
              : undefined,
      };
    },
    { current: "78", weight: "40", target: "85" },
  ),
  "study-time-calculator": single(
    "Study Time Calculator",
    [
      {
        id: "topics",
        label: "Chapters or topics to cover",
        min: 1,
        integer: true,
        placeholder: "20",
      },
      {
        id: "hours",
        label: "Hours per topic",
        min: 0,
        exclusiveMin: true,
        placeholder: "3",
      },
      {
        id: "days",
        label: "Days until the exam",
        min: 1,
        integer: true,
        placeholder: "30",
      },
      {
        id: "revision",
        label: "Extra time for revision",
        suffix: "%",
        min: 0,
        max: 200,
        default: "25",
      },
      { id: "rest", label: "Rest days", min: 0, integer: true, default: "0" },
    ],
    ({ topics, hours, days, revision, rest }) => {
      ensure(
        rest < days,
        "rest",
        "Rest days must be fewer than the days available",
      );
      const r = e.studyPlan({
        topics,
        hoursPerTopic: hours,
        days,
        revisionPercent: revision,
        restDays: rest,
      });
      return {
        rows: [
          {
            label: "Study per day",
            value: `${num(r.perDay, 1)} hours`,
            primary: true,
          },
          { label: "Total study time", value: `${num(r.total, 1)} hours` },
          { label: "Topics per day", value: num(r.topicsPerDay, 2) },
          {
            label: "Learning / revision",
            value: `${num(r.learning, 1)} h / ${num(r.revision, 1)} h`,
          },
        ],
        steps: [
          `Learning = ${topics} × ${num(hours)} h = ${num(r.learning, 1)} h`,
          `Revision = ${revision}% extra = ${num(r.revision, 1)} h`,
          `Per day = ${num(r.total, 1)} h ÷ ${r.studyDays} study days = ${num(r.perDay, 2)} h`,
        ],
        note:
          r.perDay > 10
            ? "That is more than 10 hours a day. Consider starting earlier or prioritising topics."
            : "Short sessions with breaks (for example 50 minutes on, 10 off) help you stay focused.",
      };
    },
    { topics: "20", hours: "3", days: "30", revision: "25", rest: "4" },
  ),
};
