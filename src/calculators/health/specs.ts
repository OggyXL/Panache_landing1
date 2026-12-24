import { num } from "../formula/format";
import type {
  Choices,
  FormulaMode,
  FormulaResult,
  FormulaSpec,
  InputSpec,
  Numbers,
} from "../formula/types";
import { ensure, single } from "../formula/types";
import * as h from "./logic";

const sexInput: InputSpec = {
  id: "sex",
  label: "Sex",
  kind: "select",
  default: "male",
  options: [
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
  ],
};
const ageInput: InputSpec = {
  id: "age",
  label: "Age",
  suffix: "years",
  min: 18,
  max: 100,
  integer: true,
  placeholder: "30",
  hint: "Formulas are for adults (18+).",
};
const activityInput: InputSpec = {
  id: "activity",
  label: "Activity level",
  kind: "select",
  default: "1.55",
  options: h.activityLevels,
};

interface Body {
  kg: number;
  cm: number;
  n: Numbers;
  c: Choices;
  imperial: boolean;
}

/** Metric and imperial modes sharing one computation in kg and cm. */
function bodyModes(opts: {
  weight?: boolean;
  height?: boolean;
  extra?: InputSpec[];
  before?: InputSpec[];
  example: Record<string, string>;
  compute: (b: Body) => FormulaResult;
}): FormulaMode[] {
  const { weight = true, height = true, extra = [], before = [] } = opts;
  const metric: InputSpec[] = [
    ...before,
    ...(weight
      ? [
          {
            id: "kg",
            label: "Weight",
            suffix: "kg",
            min: 20,
            max: 400,
            placeholder: "70",
          },
        ]
      : []),
    ...(height
      ? [
          {
            id: "cm",
            label: "Height",
            suffix: "cm",
            min: 100,
            max: 250,
            placeholder: "175",
          },
        ]
      : []),
    ...extra,
  ];
  const imperial: InputSpec[] = [
    ...before,
    ...(weight
      ? [
          {
            id: "lb",
            label: "Weight",
            suffix: "lb",
            min: 44,
            max: 880,
            placeholder: "154",
          },
        ]
      : []),
    ...(height
      ? [
          {
            id: "ft",
            label: "Height (feet)",
            suffix: "ft",
            min: 3,
            max: 8,
            integer: true,
            placeholder: "5",
          },
          {
            id: "in",
            label: "Height (inches)",
            suffix: "in",
            min: 0,
            max: 11.99,
            default: "0",
            placeholder: "10",
          },
        ]
      : []),
    ...extra,
  ];
  const ex = opts.example;
  return [
    {
      id: "metric",
      label: "Metric",
      inputs: metric,
      example: {
        ...(weight ? { kg: "70" } : {}),
        ...(height ? { cm: "175" } : {}),
        ...ex,
      },
      compute: (n, c) =>
        opts.compute({ kg: n.kg, cm: n.cm, n, c, imperial: false }),
    },
    {
      id: "imperial",
      label: "Imperial",
      inputs: imperial,
      example: {
        ...(weight ? { lb: "154" } : {}),
        ...(height ? { ft: "5", in: "9" } : {}),
        ...ex,
      },
      compute: (n, c) => {
        const cm = height ? h.feetInchesToCm(n.ft, n.in ?? 0) : 0;
        if (height)
          ensure(
            cm >= 100 && cm <= 250,
            "ft",
            "Height must be between 3 ft 4 in and 8 ft 2 in",
          );
        return opts.compute({
          kg: weight ? h.lbToKg(n.lb) : 0,
          cm,
          n,
          c,
          imperial: true,
        });
      },
    },
  ];
}

const weightText = (kg: number, imperial: boolean) =>
  imperial ? `${num(h.kgToLb(kg), 1)} lb` : `${num(kg, 1)} kg`;
const kcal = (v: number) => `${num(Math.round(v), 0)} kcal/day`;

function bmr(b: Body) {
  const sex = b.c.sex as h.Sex;
  return h.bmrMifflin(sex, b.kg, b.cm, b.n.age);
}

const spec = (
  title: string,
  modes: FormulaMode[],
  legend = "Units",
): FormulaSpec => ({ title, modeLegend: legend, modes });

export const healthSpecs: Record<string, FormulaSpec> = {
  "bmi-calculator": spec(
    "BMI Calculator",
    bodyModes({
      example: {},
      compute: ({ kg, cm, imperial }) => {
        const value = h.bmi(kg, cm);
        const lo = h.weightForBmi(18.5, cm);
        const hi = h.weightForBmi(24.9, cm);
        return {
          rows: [
            { label: "Your BMI", value: num(value, 1), primary: true },
            { label: "Category (WHO, adults)", value: h.bmiCategory(value) },
            {
              label: "Healthy weight range for your height",
              value: `${weightText(lo, imperial)} – ${weightText(hi, imperial)}`,
            },
          ],
          steps: [
            `BMI = weight (kg) ÷ height (m)² = ${num(kg, 2)} ÷ ${num(cm / 100, 3)}² = ${num(value, 2)}`,
            "Healthy range uses BMI 18.5 to 24.9",
          ],
          table: {
            caption: "WHO adult BMI categories",
            headers: ["BMI", "Category"],
            rows: [
              ["Below 18.5", "Underweight"],
              ["18.5 – 24.9", "Normal weight"],
              ["25 – 29.9", "Overweight"],
              ["30 – 34.9", "Obese class I"],
              ["35 – 39.9", "Obese class II"],
              ["40 and above", "Obese class III"],
            ],
          },
          note: "For many Asian populations, including Indians, health risks start at lower BMIs: 23 or more is often treated as overweight and 25 or more as obese.",
        };
      },
    }),
  ),
  "bmr-calculator": spec(
    "BMR Calculator",
    bodyModes({
      before: [sexInput, ageInput],
      extra: [
        {
          id: "bf",
          label: "Body fat",
          suffix: "%",
          min: 3,
          max: 70,
          optional: true,
          hint: "Adds the Katch-McArdle estimate.",
        },
      ],
      example: { sex: "female", age: "30", bf: "25" },
      compute: (b) => {
        const sex = b.c.sex as h.Sex;
        const mifflin = bmr(b);
        const hb = h.bmrHarrisBenedict(sex, b.kg, b.cm, b.n.age);
        return {
          rows: [
            {
              label: "BMR (Mifflin-St Jeor)",
              value: kcal(mifflin),
              primary: true,
            },
            { label: "Revised Harris-Benedict", value: kcal(hb) },
            ...(b.n.bf !== undefined
              ? [
                  {
                    label: "Katch-McArdle (uses body fat)",
                    value: kcal(h.bmrKatch(b.kg, b.n.bf)),
                  },
                ]
              : []),
          ],
          steps: [
            `Mifflin-St Jeor: 10 × ${num(b.kg, 1)} + 6.25 × ${num(b.cm, 1)} − 5 × ${b.n.age} ${sex === "male" ? "+ 5" : "− 161"} = ${num(mifflin, 0)} kcal`,
          ],
          note: "BMR is the energy your body uses at complete rest. Your daily needs are higher; use the TDEE calculator to include activity.",
        };
      },
    }),
  ),
  "tdee-calculator": spec(
    "TDEE Calculator",
    bodyModes({
      before: [sexInput, ageInput],
      extra: [activityInput],
      example: { sex: "male", age: "30", activity: "1.55" },
      compute: (b) => {
        const base = bmr(b);
        const factor = Number(b.c.activity);
        const tdee = base * factor;
        return {
          rows: [
            {
              label: "TDEE (maintenance calories)",
              value: kcal(tdee),
              primary: true,
            },
            { label: "BMR", value: kcal(base) },
            { label: "Activity multiplier", value: `× ${factor}` },
          ],
          steps: [
            `BMR (Mifflin-St Jeor) = ${num(base, 0)} kcal`,
            `TDEE = BMR × ${factor} = ${num(tdee, 0)} kcal/day`,
          ],
          table: {
            caption: "TDEE at each activity level",
            headers: ["Activity level", "Calories per day"],
            rows: h.activityLevels.map((a) => [
              a.label,
              kcal(base * Number(a.value)),
            ]),
          },
        };
      },
    }),
  ),
  "calorie-calculator": spec(
    "Calorie Calculator",
    bodyModes({
      before: [sexInput, ageInput],
      extra: [
        activityInput,
        {
          id: "goal",
          label: "Goal",
          kind: "select",
          default: "0",
          options: h.goals,
        },
      ],
      example: { sex: "female", age: "28", activity: "1.375", goal: "-500" },
      compute: (b) => {
        const sex = b.c.sex as h.Sex;
        const tdee = bmr(b) * Number(b.c.activity);
        const target = tdee + Number(b.c.goal);
        const floor = h.minimumCalories(sex);
        return {
          rows: [
            {
              label: "Daily calorie target",
              value: kcal(Math.max(target, floor)),
              primary: true,
            },
            { label: "Maintenance (TDEE)", value: kcal(tdee) },
            {
              label: "Adjustment for goal",
              value: `${Number(b.c.goal) > 0 ? "+" : ""}${b.c.goal} kcal/day`,
            },
          ],
          steps: [
            `TDEE = BMR × activity = ${num(tdee, 0)} kcal`,
            `Target = TDEE ${Number(b.c.goal) < 0 ? "−" : "+"} ${Math.abs(Number(b.c.goal))} = ${num(target, 0)} kcal`,
          ],
          note:
            target < floor
              ? `The calculated target (${num(target, 0)} kcal) is below ${floor} kcal, a commonly cited minimum without medical supervision, so ${floor} kcal is shown. Talk to a doctor or dietitian before eating less.`
              : "A deficit of about 500 kcal a day leads to roughly 0.5 kg of weight loss a week, but real results vary.",
        };
      },
    }),
  ),
  "ideal-weight-calculator": spec(
    "Ideal Weight Calculator",
    bodyModes({
      weight: false,
      before: [sexInput],
      example: { sex: "male" },
      compute: ({ cm, c, imperial }) => {
        ensure(
          cm >= 152.4,
          imperial ? "ft" : "cm",
          "These formulas are designed for heights of 5 ft (152.4 cm) or more",
        );
        const w = h.idealWeights(c.sex as h.Sex, cm);
        const lo = h.weightForBmi(18.5, cm);
        const hi = h.weightForBmi(24.9, cm);
        return {
          rows: [
            {
              label: "Healthy BMI weight range",
              value: `${weightText(lo, imperial)} – ${weightText(hi, imperial)}`,
              primary: true,
            },
            { label: "Devine (1974)", value: weightText(w.devine, imperial) },
            {
              label: "Robinson (1983)",
              value: weightText(w.robinson, imperial),
            },
            { label: "Miller (1983)", value: weightText(w.miller, imperial) },
            { label: "Hamwi (1964)", value: weightText(w.hamwi, imperial) },
          ],
          steps: [
            `Height = ${num(cm, 1)} cm = ${num(cm / 2.54 - 60, 2)} inches over 5 ft`,
            "Each formula adds a fixed weight per inch over 5 ft",
            "BMI range uses 18.5 to 24.9",
          ],
          note: "There is no single ideal weight. These formulas were developed for drug dosing and population averages; muscle mass and frame size matter.",
        };
      },
    }),
  ),
  "body-fat-calculator": {
    title: "Body Fat Calculator",
    modeLegend: "Units",
    modes: (["metric", "imperial"] as const).map((units) => {
      const u = units === "metric" ? "cm" : "in";
      const k = units === "metric" ? 1 : 2.54;
      const m = (id: string, label: string, optional = false): InputSpec => ({
        id,
        label,
        suffix: u,
        min: units === "metric" ? 10 : 4,
        max: units === "metric" ? 250 : 100,
        optional,
        placeholder: "0",
      });
      return {
        id: units,
        label: units === "metric" ? "Metric (cm)" : "Imperial (in)",
        inputs: [
          sexInput,
          m("height", "Height"),
          m("neck", "Neck"),
          m("waist", "Waist (at navel)"),
          m("hip", "Hip (women only)", true),
        ],
        example:
          units === "metric"
            ? {
                sex: "female",
                height: "165",
                neck: "33",
                waist: "75",
                hip: "95",
              }
            : { sex: "male", height: "70", neck: "15", waist: "33", hip: "" },
        compute: (n, c) => {
          const sex = c.sex as h.Sex;
          ensure(
            sex === "male" || n.hip !== undefined,
            "hip",
            "Hip measurement is required for women",
          );
          const pct = h.navyBodyFat(
            sex,
            n.height * k,
            n.waist * k,
            n.neck * k,
            n.hip !== undefined ? n.hip * k : undefined,
          );
          ensure(
            pct > 0 && pct < 75,
            "waist",
            "These measurements give an implausible result; please check them",
          );
          return {
            rows: [
              {
                label: "Body fat (U.S. Navy method)",
                value: `${num(pct, 1)}%`,
                primary: true,
              },
              { label: "Category (ACE)", value: h.bodyFatCategory(sex, pct) },
            ],
            steps: [
              sex === "male"
                ? "%BF = 495 ÷ (1.0324 − 0.19077 log₁₀(waist − neck) + 0.15456 log₁₀(height)) − 450"
                : "%BF = 495 ÷ (1.29579 − 0.35004 log₁₀(waist + hip − neck) + 0.221 log₁₀(height)) − 450",
              "Measurements in centimetres",
            ],
            note: "Tape-measure methods are typically within 3–4 percentage points of lab methods such as DEXA.",
          };
        },
      } satisfies FormulaMode;
    }),
  },
  "waist-to-height-ratio-calculator": single(
    "Waist-to-Height Ratio",
    [
      {
        id: "waist",
        label: "Waist circumference",
        min: 0,
        exclusiveMin: true,
        placeholder: "80",
        hint: "Measure midway between the lowest rib and the top of the hip bone.",
      },
      {
        id: "height",
        label: "Height",
        min: 0,
        exclusiveMin: true,
        placeholder: "175",
        hint: "Use the same unit (cm or inches) for both.",
      },
    ],
    ({ waist, height }) => {
      ensure(
        waist < height,
        "waist",
        "Waist should be smaller than height; check the units",
      );
      const r = h.waistToHeight(waist, height);
      return {
        rows: [
          {
            label: "Waist-to-height ratio",
            value: num(r.ratio, 2),
            primary: true,
          },
          { label: "Category", value: r.category },
          {
            label: "Waist for a ratio of 0.5",
            value: `below ${num(height / 2, 1)}`,
          },
        ],
        steps: [
          `Ratio = waist ÷ height = ${num(waist)} ÷ ${num(height)} = ${num(r.ratio, 3)}`,
        ],
        note: "Simple rule: keep your waist to less than half your height (NICE guidance for adults).",
      };
    },
    { waist: "80", height: "175" },
  ),
  "water-intake-calculator": spec(
    "Water Intake Calculator",
    bodyModes({
      height: false,
      extra: [
        {
          id: "exercise",
          label: "Exercise per day",
          suffix: "min",
          min: 0,
          max: 600,
          default: "0",
        },
      ],
      example: { exercise: "45" },
      compute: ({ kg, n, imperial }) => {
        const w = h.waterIntake(kg, n.exercise);
        const oz = (l: number) => `${num(l * 33.814, 0)} fl oz`;
        return {
          rows: [
            {
              label: "Daily water intake",
              value: `${num(w.low, 1)} – ${num(w.high, 1)} litres`,
              primary: true,
            },
            ...(imperial
              ? [
                  {
                    label: "In fluid ounces",
                    value: `${oz(w.low)} – ${oz(w.high)}`,
                  },
                ]
              : []),
            {
              label: "Glasses (250 ml)",
              value: `${Math.ceil((w.low * 1000) / 250)} – ${Math.ceil((w.high * 1000) / 250)}`,
            },
            { label: "Extra for exercise", value: `${num(w.extra, 2)} litres` },
          ],
          steps: [
            `Base: 30–35 ml × ${num(kg, 1)} kg`,
            `Exercise: + about 500 ml per hour (${n.exercise} min)`,
          ],
          note: "This is a rule of thumb for total fluids. Hot weather, illness, pregnancy and breastfeeding increase needs; some medical conditions limit fluids.",
        };
      },
    }),
  ),
  "protein-calculator": spec(
    "Protein Calculator",
    bodyModes({
      height: false,
      extra: [
        {
          id: "goal",
          label: "Goal",
          kind: "select",
          default: "1.2-1.6",
          options: h.proteinGoals,
        },
      ],
      example: { goal: "1.6-2.2" },
      compute: ({ kg, c }) => {
        const p = h.proteinRange(kg, c.goal);
        const range =
          p.low === p.high
            ? `${num(p.low, 0)} g`
            : `${num(p.low, 0)} – ${num(p.high, 0)} g`;
        return {
          rows: [
            { label: "Protein per day", value: range, primary: true },
            {
              label: "Per meal (3 meals)",
              value:
                p.low === p.high
                  ? `${num(p.low / 3, 0)} g`
                  : `${num(p.low / 3, 0)} – ${num(p.high / 3, 0)} g`,
            },
            {
              label: "Rate used",
              value:
                p.lo === p.hi ? `${p.lo} g per kg` : `${p.lo}–${p.hi} g per kg`,
            },
          ],
          steps: [
            `Protein = body weight × rate = ${num(kg, 1)} kg × ${p.lo}${p.hi !== p.lo ? `–${p.hi}` : ""} g/kg`,
          ],
          note: "People with kidney disease should follow their doctor's advice on protein.",
        };
      },
    }),
  ),
  "macro-calculator": {
    title: "Macro Calculator",
    modeLegend: "Split",
    modes: [
      {
        id: "preset",
        label: "Preset split",
        inputs: [
          {
            id: "calories",
            label: "Daily calories",
            suffix: "kcal",
            min: 800,
            max: 10000,
            placeholder: "2000",
            hint: "Use the calorie calculator if you are unsure.",
          },
          {
            id: "split",
            label: "Macro split",
            kind: "select",
            default: "balanced",
            options: Object.entries(h.macroSplits).map(([value, s]) => ({
              value,
              label: s.label,
            })),
          },
        ],
        example: { calories: "2000", split: "balanced" },
        compute: ({ calories }, { split }) =>
          macroResult(calories, h.macroSplits[split]),
      },
      {
        id: "custom",
        label: "Custom split",
        inputs: [
          {
            id: "calories",
            label: "Daily calories",
            suffix: "kcal",
            min: 800,
            max: 10000,
            placeholder: "2000",
          },
          {
            id: "protein",
            label: "Protein",
            suffix: "%",
            min: 0,
            max: 100,
            default: "30",
          },
          {
            id: "carbs",
            label: "Carbohydrates",
            suffix: "%",
            min: 0,
            max: 100,
            default: "40",
          },
          {
            id: "fat",
            label: "Fat",
            suffix: "%",
            min: 0,
            max: 100,
            default: "30",
          },
        ],
        example: { calories: "2200", protein: "25", carbs: "50", fat: "25" },
        compute: ({ calories, protein, carbs, fat }) => {
          ensure(
            Math.abs(protein + carbs + fat - 100) < 1e-9,
            "fat",
            `Percentages add up to ${num(protein + carbs + fat)}%; they must total 100%`,
          );
          return macroResult(calories, { protein, carbs, fat });
        },
      },
    ],
  },
  "heart-rate-calculator": single(
    "Heart Rate Calculator",
    [
      {
        id: "age",
        label: "Age",
        suffix: "years",
        min: 10,
        max: 100,
        integer: true,
        placeholder: "35",
      },
      {
        id: "resting",
        label: "Resting heart rate",
        suffix: "bpm",
        min: 30,
        max: 120,
        optional: true,
        hint: "Adds the more personal Karvonen method.",
      },
    ],
    ({ age, resting }) => {
      const r = h.heartRateZones(age, resting);
      const bpm = (v: number) => `${Math.round(v)} bpm`;
      return {
        rows: [
          {
            label: "Estimated maximum heart rate",
            value: bpm(r.max),
            primary: true,
          },
          { label: "Tanaka estimate (208 − 0.7 × age)", value: bpm(r.tanaka) },
          {
            label: "Moderate exercise (zone 2–3)",
            value: `${bpm(r.zones[1].low)} – ${bpm(r.zones[2].high)}`,
          },
          {
            label: "Method",
            value:
              r.method === "karvonen"
                ? "Karvonen (heart rate reserve)"
                : "% of maximum heart rate",
          },
        ],
        steps: [
          `Max HR = 220 − ${age} = ${r.max} bpm`,
          r.method === "karvonen"
            ? `Target = resting + (max − resting) × intensity, resting = ${resting} bpm`
            : "Target = max HR × intensity",
        ],
        table: {
          caption: "Heart rate training zones",
          headers: ["Zone", "Intensity", "Heart rate"],
          rows: r.zones.map((z) => [
            z.name,
            `${z.from * 100}–${z.to * 100}%`,
            `${bpm(z.low)} – ${bpm(z.high)}`,
          ]),
        },
        note: "Age-based maximums can be off by 10–20 bpm for individuals. Beta blockers and other medicines change heart rate response.",
      };
    },
    { age: "35", resting: "62" },
  ),
};

function macroResult(
  calories: number,
  split: { protein: number; carbs: number; fat: number },
): FormulaResult {
  const g = h.macros(calories, split);
  return {
    rows: [
      { label: "Protein", value: `${num(g.protein, 0)} g`, primary: true },
      { label: "Carbohydrates", value: `${num(g.carbs, 0)} g` },
      { label: "Fat", value: `${num(g.fat, 0)} g` },
      { label: "Calories", value: kcal(calories) },
    ],
    steps: [
      `Protein: ${calories} × ${split.protein}% ÷ 4 kcal/g`,
      `Carbs: ${calories} × ${split.carbs}% ÷ 4 kcal/g`,
      `Fat: ${calories} × ${split.fat}% ÷ 9 kcal/g`,
    ],
    breakdown: {
      title: "Calories from each macronutrient",
      parts: [
        {
          label: "Protein",
          value: split.protein,
          display: `${num((calories * split.protein) / 100, 0)} kcal`,
        },
        {
          label: "Carbohydrates",
          value: split.carbs,
          display: `${num((calories * split.carbs) / 100, 0)} kcal`,
        },
        {
          label: "Fat",
          value: split.fat,
          display: `${num((calories * split.fat) / 100, 0)} kcal`,
        },
      ],
    },
  };
}
