import { compileFunction, evaluate, parse } from "@/lib/expression";
import type {
  FormulaResult,
  FormulaSpec,
  InputSpec,
  NumberInput,
  SelectInput,
  TextInput,
} from "../formula/types";
import { FieldError, ensure, single } from "../formula/types";
import {
  differentiate,
  evaluateAt,
  integrate,
  parseLimit,
  polynomialAntiderivative,
  toPolynomial,
} from "./calculus";
import {
  arg,
  cAdd,
  cDiv,
  cMul,
  cPow,
  cSub,
  conj,
  formatComplex,
  modulus,
  parseComplex,
  type Complex,
} from "./complex";
import * as L from "./logic";
import {
  addMatrices,
  determinant,
  inverse,
  multiplyMatrices,
  parseMatrix,
  rank,
  size,
  transpose,
  type Matrix,
} from "./matrix";
import {
  addPoly,
  complexRoots,
  degree,
  derivativePoly,
  dividePoly,
  evaluatePoly,
  formatPolynomial,
  hornerSteps,
  MAX_ROOT_DEGREE,
  multiplyPoly,
  parsePolynomial,
  realRoots,
  type Poly,
} from "./polynomial";
import {
  fmt,
  formatDecimal,
  formatQ,
  formatQAuto,
  parseQ,
  toNumber,
  type Q,
} from "./rational";

// ---- Helpers -----------------------------------------------------------------

/** Run fn and turn any error into a message under the given field. */
function guard<T>(field: string, fn: () => T): T {
  try {
    return fn();
  } catch (e) {
    if (e instanceof FieldError) throw e;
    throw new FieldError(field, e instanceof Error ? e.message : String(e));
  }
}

/** Steps are React keys, so they must be unique. */
const uniq = (steps: string[]) => [...new Set(steps)];

const text = (
  id: string,
  label: string,
  extra: Partial<TextInput> = {},
): TextInput => ({
  kind: "text",
  id,
  label,
  code: true,
  maxLength: 200,
  ...extra,
});

const select = (
  id: string,
  label: string,
  options: [string, string][],
  def = options[0][0],
): SelectInput => ({
  kind: "select",
  id,
  label,
  default: def,
  options: options.map(([value, label]) => ({ value, label })),
});

const number = (
  id: string,
  label: string,
  extra: Partial<NumberInput> = {},
): NumberInput => ({ id, label, placeholder: "0", ...extra });

/** A number typed as text, allowing expressions such as pi/6 or sqrt(3)/2. */
function numberFromText(field: string, value: string): number {
  return guard(field, () => evaluate(value, { angle: "rad" }));
}

const deg = (x: number) => `${fmt(x)}°`;
const pct = (p: number) => `${fmt(p * 100, 6)}%`;

/** "1/2 = 0.5", or just "0.5" when the exact form adds nothing. */
function exactAndDecimal(exact: string | null | undefined, value: number) {
  const decimal = fmt(value);
  if (!exact || exact === decimal || exact.replace("−", "-") === String(value))
    return decimal;
  return `${exact} ≈ ${decimal}`;
}

/** Split a long digit string into rows for a table. */
function digitTable(caption: string, digits: string) {
  const rows: string[][] = [];
  for (let i = 0; i < digits.length; i += 50)
    rows.push([
      `${i + 1}–${Math.min(i + 50, digits.length)}`,
      digits.slice(i, i + 50),
    ]);
  return { caption, headers: ["Digits", "Value"], rows };
}

/** Rows for a big integer result: exact when short, scientific + digit table when long. */
function bigResult(label: string, value: bigint): FormulaResult {
  const digits = value.toString();
  if (digits.length <= 24)
    return { rows: [{ label, value: L.groupIndian(value), primary: true }] };
  return {
    rows: [
      { label, value: `≈ ${L.scientificBig(value)}`, primary: true },
      { label: "Number of digits", value: fmt(digits.length) },
    ],
    table: digitTable(
      `Exact value of ${label} (${digits.length} digits)`,
      digits,
    ),
  };
}

// ---- Trigonometry --------------------------------------------------------------

const unitSelect = select("unit", "Angle unit", [
  ["deg", "Degrees"],
  ["rad", "Radians"],
]);

const trigonometrySpec = single(
  "Trigonometry Calculator",
  [
    text("angle", "Angle (θ)", {
      placeholder: "30",
      default: "30",
      hint: "A number or an expression such as pi/6 or 2pi/3",
    }),
    unitSelect,
    select(
      "fn",
      "Main function",
      L.TRIG_NAMES.map((n): [string, string] => [n, `${n} θ`]),
    ),
  ],
  (_, c) => {
    const unit = c.unit as "deg" | "rad";
    const angle = numberFromText("angle", c.angle);
    const t = guard("angle", () => L.trigonometry(angle, unit));
    const main = t.values.find((v) => v.name === c.fn) ?? t.values[0];
    const angleLabel =
      unit === "deg" ? `${c.angle.trim()}°` : `${c.angle.trim()} rad`;
    const pi = L.piMultiple(t.degrees);
    const steps: string[] = [];
    if (unit === "rad")
      steps.push(
        `Convert to degrees: θ = ${fmt(angle)} × 180/π = ${deg(t.degrees)}`,
      );
    if (Math.abs(t.normalized - t.degrees) > 1e-9)
      steps.push(
        `Reduce to the range 0°–360° by adding or subtracting 360°: ${deg(t.degrees)} → ${deg(t.normalized)}`,
      );
    steps.push(
      t.quadrant === 0
        ? `${deg(t.normalized)} lies on an axis, so the values come from the unit circle point directly`
        : `${deg(t.normalized)} is in quadrant ${["I", "II", "III", "IV"][t.quadrant - 1]}; the reference angle is ${deg(t.reference)}`,
    );
    if (t.quadrant > 0)
      steps.push(
        [
          "Signs by quadrant (ASTC): I all positive",
          "II only sin and csc positive",
          "III only tan and cot positive",
          "IV only cos and sec positive",
        ].join("; "),
      );
    if (t.special)
      steps.push(
        `${deg(t.reference)} is a special angle, so exact values come from the 30-60-90 and 45-45-90 triangles (and 15° = 45° − 30°)`,
      );
    steps.push("csc θ = 1/sin θ, sec θ = 1/cos θ, cot θ = cos θ/sin θ");
    const undefinedOnes = t.values
      .filter((v) => v.value === null)
      .map((v) => v.name);
    if (undefinedOnes.length)
      steps.push(
        `${undefinedOnes.join(" and ")} ${undefinedOnes.length > 1 ? "are" : "is"} undefined here because ${undefinedOnes.includes("tan") || undefinedOnes.includes("sec") ? "cos θ = 0" : "sin θ = 0"} (division by zero)`,
      );
    return {
      rows: [
        {
          label: `${main.name}(${angleLabel})`,
          value:
            main.value === null
              ? "Undefined"
              : exactAndDecimal(main.exact, main.value),
          primary: true,
        },
        { label: "Angle in degrees", value: deg(t.degrees) },
        {
          label: "Angle in radians",
          value: pi ? `${pi} ≈ ${fmt(t.radians)}` : fmt(t.radians),
        },
        { label: "Reference angle", value: deg(t.reference) },
        {
          label: "Quadrant",
          value:
            t.quadrant === 0
              ? "On an axis"
              : ["I", "II", "III", "IV"][t.quadrant - 1],
        },
      ],
      steps: uniq(steps),
      table: {
        caption: `All six trigonometric functions of ${angleLabel}`,
        headers: ["Function", "Exact value", "Decimal value"],
        rows: t.values.map((v) => [
          `${v.name} θ`,
          v.value === null ? "Undefined" : (v.exact ?? "—"),
          v.value === null ? "Undefined" : fmt(v.value),
        ]),
      },
    };
  },
  { angle: "30", unit: "deg", fn: "sin" },
);

// ---- Inverse trigonometry ----------------------------------------------------

const GENERAL: Record<L.InverseName, (a: string) => string> = {
  asin: (a) => `θ = ${a} + 360°k or θ = 180° − ${a} + 360°k`,
  acos: (a) => `θ = ±${a} + 360°k`,
  atan: (a) => `θ = ${a} + 180°k`,
  acsc: (a) => `θ = ${a} + 360°k or θ = 180° − ${a} + 360°k`,
  asec: (a) => `θ = ±${a} + 360°k`,
  acot: (a) => `θ = ${a} + 180°k`,
};
const BASE_FN: Record<L.InverseName, string> = {
  asin: "sin",
  acos: "cos",
  atan: "tan",
  acsc: "csc",
  asec: "sec",
  acot: "cot",
};

const inverseTrigSpec: FormulaSpec = {
  title: "Inverse Trigonometry Calculator",
  modeLegend: "Calculate",
  modes: [
    {
      id: "inverse",
      label: "asin, acos, atan…",
      inputs: [
        select("fn", "Function", [
          ["asin", "asin (arcsin, sin⁻¹)"],
          ["acos", "acos (arccos, cos⁻¹)"],
          ["atan", "atan (arctan, tan⁻¹)"],
          ["acsc", "acsc (arccsc)"],
          ["asec", "asec (arcsec)"],
          ["acot", "acot (arccot)"],
        ]),
        text("x", "Value (x)", {
          placeholder: "0.5",
          default: "0.5",
          hint: "A number or an expression such as sqrt(3)/2",
        }),
      ],
      example: { fn: "asin", x: "0.5" },
      compute: (_, c) => {
        const name = c.fn as L.InverseName;
        const x = numberFromText("x", c.x);
        const rad = guard("x", () => L.inverseTrig(name, x));
        const degrees = L.tidy((rad * 180) / Math.PI);
        const pi = L.piMultiple(degrees);
        const base = BASE_FN[name];
        return {
          rows: [
            {
              label: `${name}(${c.x.trim()}) in degrees`,
              value: deg(degrees),
              primary: true,
            },
            {
              label: "In radians",
              value: pi ? `${pi} ≈ ${fmt(L.tidy(rad))}` : fmt(L.tidy(rad)),
            },
            { label: "Principal range", value: INVERSE_RANGE_TEXT(name) },
            {
              label: "All solutions (k any integer)",
              value: GENERAL[name](deg(degrees)),
            },
          ],
          steps: uniq([
            `${name}(x) is the angle θ in the principal range whose ${base} is x`,
            ...(name === "acsc" || name === "asec"
              ? [
                  `${name}(x) = a${name === "acsc" ? "sin" : "cos"}(1/x) = a${name === "acsc" ? "sin" : "cos"}(${fmt(1 / x)})`,
                ]
              : name === "acot"
                ? [
                    "acot(x) = 90° − atan(x), giving a value between 0° and 180°",
                  ]
                : []),
            `θ = ${deg(degrees)} = ${fmt(L.tidy(rad))} rad`,
            `Check: ${base}(${deg(degrees)}) = ${fmt(L.tidy(evalTrig(base, rad)))}`,
            `${base} repeats, so other angles also work: ${GENERAL[name](deg(degrees))}`,
          ]),
        };
      },
    },
    {
      id: "atan2",
      label: "Angle of a point, atan2(y, x)",
      inputs: [
        number("y", "y coordinate", { placeholder: "1" }),
        number("x", "x coordinate", { placeholder: "-1" }),
      ],
      example: { y: "1", x: "-1" },
      compute: ({ y, x }) => {
        const rad = guard("x", () => L.atan2(y, x));
        const degrees = L.tidy((rad * 180) / Math.PI);
        const full = degrees < 0 ? L.tidy(degrees + 360) : degrees;
        const pi = L.piMultiple(degrees);
        const quadrant =
          x > 0 && y > 0
            ? "I"
            : x < 0 && y > 0
              ? "II"
              : x < 0 && y < 0
                ? "III"
                : x > 0 && y < 0
                  ? "IV"
                  : "On an axis";
        const steps = [`r = √(x² + y²) = ${fmt(Math.hypot(x, y))}`];
        if (x !== 0) {
          const basic = L.tidy((Math.atan(y / x) * 180) / Math.PI);
          steps.push(`atan(y/x) = atan(${fmt(y / x)}) = ${deg(basic)}`);
          if (x < 0)
            steps.push(
              `x is negative, so the point is on the left; add ${y >= 0 ? "180°" : "−180°"} to get ${deg(degrees)}`,
            );
        } else
          steps.push(`x = 0, so the point is on the y-axis at ${deg(degrees)}`);
        return {
          rows: [
            {
              label: "Angle, −180° to 180°",
              value: deg(degrees),
              primary: true,
            },
            { label: "Angle, 0° to 360°", value: deg(full) },
            {
              label: "In radians",
              value: pi ? `${pi} ≈ ${fmt(L.tidy(rad))}` : fmt(L.tidy(rad)),
            },
            { label: "Quadrant", value: quadrant },
            { label: "Distance from origin r", value: fmt(Math.hypot(x, y)) },
          ],
          steps: uniq(steps),
          note: "atan2 uses the signs of both x and y, so it gives the correct quadrant, unlike atan(y/x).",
        };
      },
    },
  ],
};

function INVERSE_RANGE_TEXT(name: L.InverseName) {
  return L.INVERSE_RANGE[name];
}

function evalTrig(name: string, rad: number): number {
  switch (name) {
    case "sin":
      return Math.sin(rad);
    case "cos":
      return Math.cos(rad);
    case "tan":
      return Math.tan(rad);
    case "csc":
      return 1 / Math.sin(rad);
    case "sec":
      return 1 / Math.cos(rad);
    default:
      return 1 / Math.tan(rad);
  }
}

// ---- Logarithms -----------------------------------------------------------------

const baseText = (id = "base") =>
  text(id, "Base (b)", {
    placeholder: "10",
    default: "10",
    hint: "Any positive number except 1. Type e for the natural log.",
  });

/** The base as a number; "e" is exactly Math.E. */
const baseValue = (value: string) =>
  value.trim().toLowerCase() === "e" ? Math.E : numberFromText("base", value);

const subscript = (b: number) => (b === Math.E ? "e" : fmt(b));

function fractionText(x: number): string | null {
  const f = L.simpleFraction(x);
  if (!f || f.d === 1) return null;
  return `${f.n < 0 ? "−" : ""}${Math.abs(f.n)}/${f.d}`;
}

const logarithmSpec: FormulaSpec = {
  title: "Logarithm Calculator",
  modeLegend: "Find",
  modes: [
    {
      id: "log",
      label: "log_b(x)",
      inputs: [
        number("x", "Number (x)", {
          placeholder: "1000",
          min: 0,
          exclusiveMin: true,
        }),
        baseText(),
      ],
      example: { x: "1000", base: "10" },
      compute: ({ x }, c) => {
        const b = baseValue(c.base);
        const y = guard("base", () => L.logarithm(x, b));
        const frac = fractionText(y);
        return {
          rows: [
            {
              label: `log base ${subscript(b)} of ${fmt(x)}`,
              value: frac ? `${frac} ≈ ${fmt(y)}` : fmt(y),
              primary: true,
            },
            { label: "Natural log ln(x)", value: fmt(Math.log(x)) },
            { label: "Common log log₁₀(x)", value: fmt(L.tidy(Math.log10(x))) },
            { label: "Binary log log₂(x)", value: fmt(L.tidy(Math.log2(x))) },
          ],
          steps: uniq([
            `log_b(x) = y means b^y = x`,
            `Change of base: log_${subscript(b)}(${fmt(x)}) = ln(${fmt(x)}) ÷ ln(${subscript(b)}) = ${fmt(Math.log(x))} ÷ ${fmt(Math.log(b))} = ${fmt(y)}`,
            `Check: ${subscript(b)}^${fmt(y)} = ${fmt(b ** y)}`,
          ]),
        };
      },
    },
    {
      id: "antilog",
      label: "x (antilog)",
      inputs: [
        baseText(),
        number("y", "Logarithm value (y)", { placeholder: "3" }),
      ],
      example: { base: "10", y: "3" },
      compute: ({ y }, c) => {
        const b = baseValue(c.base);
        const x = guard("y", () => L.antilog(b, y));
        return {
          rows: [
            {
              label: `x where log base ${subscript(b)} of x = ${fmt(y)}`,
              value: fmt(x),
              primary: true,
            },
          ],
          steps: [
            `log_b(x) = y ⇔ x = b^y`,
            `x = ${subscript(b)}^${fmt(y)} = ${fmt(x)}`,
          ],
        };
      },
    },
    {
      id: "base",
      label: "Base b",
      inputs: [
        number("x", "Number (x)", {
          placeholder: "81",
          min: 0,
          exclusiveMin: true,
        }),
        number("y", "Logarithm value (y)", { placeholder: "4" }),
      ],
      example: { x: "81", y: "4" },
      compute: ({ x, y }) => {
        const b = guard("y", () => L.solveLogBase(x, y));
        ensure(b !== 1, "y", "That gives base 1, which is not allowed");
        return {
          rows: [
            {
              label: `Base b where log_b(${fmt(x)}) = ${fmt(y)}`,
              value: fmt(b),
              primary: true,
            },
          ],
          steps: [
            `log_b(x) = y ⇔ b^y = x`,
            `b = x^(1/y) = ${fmt(x)}^(1/${fmt(y)}) = ${fmt(b)}`,
            `Check: ${fmt(b)}^${fmt(y)} = ${fmt(b ** y)}`,
          ],
        };
      },
    },
  ],
};

// ---- Exponents --------------------------------------------------------------------

const exponentSpec: FormulaSpec = {
  title: "Exponent Calculator",
  modeLegend: "Find",
  modes: [
    {
      id: "power",
      label: "a^b",
      inputs: [
        number("a", "Base (a)", { placeholder: "2" }),
        text("b", "Exponent (b)", {
          placeholder: "10",
          default: "10",
          maxLength: 40,
          hint: "A whole number, decimal or fraction such as -3, 0.5 or 2/3",
        }),
      ],
      example: { a: "2", b: "10" },
      compute: ({ a }, c) => {
        const b = parseQ(c.b);
        if (!b)
          throw new FieldError(
            "b",
            "Enter the exponent as a number or a fraction such as 2/3",
          );
        ensure(
          Math.abs(toNumber(b)) <= 1e6,
          "b",
          "Use an exponent between −1,000,000 and 1,000,000",
        );
        const r = guard("a", () => L.power(a, b));
        const label = `${a < 0 ? `(${fmt(a)})` : fmt(a)}^${b.d === BigInt(1) && b.n >= BigInt(0) ? formatQ(b) : `(${formatQ(b)})`}`;
        if (r.value === null)
          return {
            rows: [
              { label, value: "Not a real number", primary: true },
              {
                label: "Principal complex value",
                value: formatComplex(r.complex!),
              },
            ],
            steps: uniq(r.steps),
            note: r.note,
          };
        let result: FormulaResult;
        if (r.exact && r.exact.length > 30 && !r.exact.includes("/")) {
          result = bigResult(label, BigInt(r.exact.replace("−", "-")));
        } else if (r.exact && r.exact.length <= 30) {
          const value = r.exact.includes("/")
            ? `${r.exact} ≈ ${fmt(r.value)}`
            : L.groupIndian(BigInt(r.exact.replace("−", "-")));
          result = { rows: [{ label, value, primary: true }] };
        } else if (r.value === 0 || !Number.isFinite(r.value)) {
          // Too large or too small for a double: work with log10 instead.
          const log10 = toNumber(b) * Math.log10(Math.abs(a));
          const e = Math.floor(log10);
          const mantissa = (10 ** (log10 - e)).toFixed(6).replace(/\.?0+$/, "");
          const sign = r.value < 0 || Object.is(r.value, -0) ? "−" : "";
          result = {
            rows: [
              { label, value: `≈ ${sign}${mantissa} × 10^${e}`, primary: true },
              ...(e >= 0
                ? [{ label: "Number of digits", value: fmt(e + 1) }]
                : []),
            ],
          };
        } else {
          result = { rows: [{ label, value: fmt(r.value), primary: true }] };
        }
        if (
          Number.isFinite(r.value) &&
          r.value !== 0 &&
          (Math.abs(r.value) >= 1e6 || Math.abs(r.value) < 1e-3) &&
          result.rows.length === 1
        )
          result.rows.push({
            label: "Scientific notation",
            value: r.value
              .toExponential(6)
              .replace(/\.?0+e/, "e")
              .replace(/e\+?(-?\d+)/, " × 10^$1"),
          });
        return {
          ...result,
          steps: uniq(
            r.steps.length ? r.steps : [`${label} = ${fmt(r.value)}`],
          ),
          note: r.note,
        };
      },
    },
    {
      id: "exponent",
      label: "Exponent x in a^x = y",
      inputs: [
        number("a", "Base (a)", {
          placeholder: "2",
          min: 0,
          exclusiveMin: true,
        }),
        number("y", "Result (y)", {
          placeholder: "1024",
          min: 0,
          exclusiveMin: true,
        }),
      ],
      example: { a: "2", y: "1024" },
      compute: ({ a, y }) => {
        const x = guard("a", () => L.solveExponent(a, y));
        const frac = fractionText(x);
        return {
          rows: [
            {
              label: `x where ${fmt(a)}^x = ${fmt(y)}`,
              value: frac ? `${frac} ≈ ${fmt(x)}` : fmt(x),
              primary: true,
            },
          ],
          steps: [
            "Take logarithms of both sides: x·ln(a) = ln(y)",
            `x = ln(${fmt(y)}) ÷ ln(${fmt(a)}) = ${fmt(Math.log(y))} ÷ ${fmt(Math.log(a))} = ${fmt(x)}`,
            `Check: ${fmt(a)}^${fmt(x)} = ${fmt(a ** x)}`,
          ],
        };
      },
    },
    {
      id: "base",
      label: "Base x in x^b = y",
      inputs: [
        number("b", "Exponent (b)", { placeholder: "3" }),
        number("y", "Result (y)", { placeholder: "125" }),
      ],
      example: { b: "3", y: "125" },
      compute: ({ b, y }) => {
        const roots = guard("b", () => L.solveBase(b, y));
        return {
          rows: [
            {
              label: `x where x^${fmt(b)} = ${fmt(y)}`,
              value: roots.length === 2 ? `±${fmt(roots[1])}` : fmt(roots[0]),
              primary: true,
            },
          ],
          steps: uniq([
            `Raise both sides to the power 1/b: x = y^(1/b) = ${fmt(y)}^(1/${fmt(b)})`,
            roots.length === 2
              ? `The exponent is even, so both ${fmt(roots[1])} and −${fmt(roots[1])} work`
              : `x = ${fmt(roots[0])}`,
          ]),
        };
      },
    },
  ],
};

// ---- Matrices ------------------------------------------------------------------------

const MATRIX_OPS: [string, string][] = [
  ["det", "Determinant of A"],
  ["inverse", "Inverse of A"],
  ["transpose", "Transpose of A"],
  ["rank", "Rank of A"],
  ["add", "A + B"],
  ["subtract", "A − B"],
  ["multiply", "A × B"],
];

function matrixTable(caption: string, m: Matrix, show: (x: Q) => string) {
  return {
    caption,
    headers: ["", ...m[0].map((_, j) => `C${j + 1}`)],
    rows: m.map((row, i) => [`R${i + 1}`, ...row.map(show)]),
  };
}

const inline = (m: Matrix, show: (x: Q) => string) =>
  `[${m.map((row) => row.map(show).join("  ")).join(";  ")}]`;

const matrixSpec = single(
  "Matrix Calculator",
  [
    text("a", "Matrix A", {
      multiline: true,
      default: "2 1\n1 3",
      placeholder: "2 1\n1 3",
      maxLength: 600,
      hint: "One row per line; separate values with spaces or commas. Fractions like 1/2 are fine. Up to 6×6.",
    }),
    select("op", "Operation", MATRIX_OPS),
    text("b", "Matrix B (for A + B, A − B, A × B)", {
      multiline: true,
      optional: true,
      placeholder: "1 0\n0 1",
      maxLength: 600,
    }),
    select("show", "Show results as", [
      ["fraction", "Fractions (exact)"],
      ["decimal", "Decimals"],
    ]),
  ],
  (_, c) => {
    const A = guard("a", () => parseMatrix(c.a));
    const show =
      c.show === "decimal"
        ? (x: Q) => formatDecimal(toNumber(x))
        : (x: Q) => formatQAuto(x, 14);
    const op = c.op;
    const needsB = op === "add" || op === "subtract" || op === "multiply";
    let B: Matrix | null = null;
    if (needsB) {
      ensure(Boolean(c.b), "b", "Enter matrix B for this operation");
      B = guard("b", () => parseMatrix(c.b));
    }
    const sizeRow = { label: "Size of A", value: size(A) };
    if (op === "det") {
      const r = guard("a", () => determinant(A));
      return {
        rows: [
          { label: "det(A)", value: show(r.value), primary: true },
          sizeRow,
        ],
        steps: uniq(r.steps),
        note:
          r.value.n === BigInt(0)
            ? "det(A) = 0, so A is singular and has no inverse."
            : undefined,
      };
    }
    if (op === "rank") {
      const r = rank(A);
      const full = Math.min(A.length, A[0].length);
      return {
        rows: [
          { label: "rank(A)", value: String(r.value), primary: true },
          sizeRow,
          {
            label: "Full rank?",
            value: r.value === full ? "Yes" : `No (full rank would be ${full})`,
          },
        ],
        steps: uniq(r.steps),
      };
    }
    let result: Matrix;
    let steps: string[];
    let extra: { label: string; value: string }[] = [];
    if (op === "inverse") {
      const r = guard("a", () => inverse(A));
      result = r.value;
      steps = r.steps;
      extra = [{ label: "det(A)", value: show(r.det) }];
    } else if (op === "transpose") {
      result = transpose(A);
      steps = ["Swap rows and columns: row i of A becomes column i of Aᵀ"];
    } else if (op === "multiply") {
      result = guard("b", () => multiplyMatrices(A, B!));
      const first = A[0]
        .map((x, k) => `${formatQ(x)}×${formatQ(B![k][0])}`)
        .join(" + ");
      steps = [
        `A is ${size(A)} and B is ${size(B!)}, so A × B is ${size(result)}`,
        "Each entry (i, j) is row i of A times column j of B, multiplied entry by entry and added",
        `For example, entry (1, 1) = ${first} = ${formatQ(result[0][0])}`,
      ];
    } else {
      result = guard("b", () => addMatrices(A, B!, op === "subtract"));
      steps = [
        `${op === "add" ? "Add" : "Subtract"} matching entries: (A ${op === "add" ? "+" : "−"} B)ᵢⱼ = aᵢⱼ ${op === "add" ? "+" : "−"} bᵢⱼ`,
        `For example, entry (1, 1) = ${formatQ(A[0][0])} ${op === "add" ? "+" : "−"} ${formatQ(B![0][0])} = ${formatQ(result[0][0])}`,
      ];
    }
    const label = MATRIX_OPS.find(([v]) => v === op)![1];
    return {
      rows: [
        { label, value: inline(result, show), primary: true },
        { label: "Size of result", value: size(result) },
        ...extra,
      ],
      steps: uniq(steps),
      table: matrixTable(label, result, show),
    };
  },
  { a: "2 1\n1 3", op: "inverse", show: "fraction" },
);

// ---- Complex numbers --------------------------------------------------------------

const COMPLEX_OPS: [string, string][] = [
  ["add", "z₁ + z₂"],
  ["subtract", "z₁ − z₂"],
  ["multiply", "z₁ × z₂"],
  ["divide", "z₁ ÷ z₂"],
  ["modulus", "Modulus |z₁|"],
  ["argument", "Argument arg(z₁)"],
  ["conjugate", "Conjugate of z₁"],
  ["polar", "Polar form of z₁"],
  ["power", "Power z₁ⁿ"],
];

const sq = (x: number) => (x < 0 ? `(${fmt(x)})²` : `${fmt(x)}²`);

const polarText = (z: Complex) => {
  const r = modulus(z);
  const t = (arg(z) * 180) / Math.PI;
  return `${fmt(r)} ∠ ${fmt(L.tidy(t))}°`;
};

const complexSpec = single(
  "Complex Number Calculator",
  [
    text("z1", "First number (z₁)", {
      placeholder: "3+4i",
      default: "3+4i",
      maxLength: 60,
      hint: "Form a+bi, e.g. 3+4i, -2i, 5 or 1.5-0.5i",
    }),
    select("op", "Operation", COMPLEX_OPS),
    text("z2", "Second number (z₂)", {
      placeholder: "1-2i",
      optional: true,
      maxLength: 60,
      hint: "Needed for +, −, × and ÷",
    }),
    number("n", "Power n (for zⁿ)", {
      optional: true,
      placeholder: "2",
      min: -1000,
      max: 1000,
      hint: "Any real number; whole numbers are exact",
    }),
  ],
  (n, c) => {
    const z1 = guard("z1", () => parseComplex(c.z1));
    const op = c.op;
    const binary = ["add", "subtract", "multiply", "divide"].includes(op);
    let z2: Complex = { re: 0, im: 0 };
    if (binary) {
      ensure(
        Boolean(c.z2),
        "z2",
        "Enter the second number z₂ for this operation",
      );
      z2 = guard("z2", () => parseComplex(c.z2));
    }
    const f = formatComplex;
    const { re: a, im: b } = z1;
    const { re: cc, im: d } = z2;
    let result: Complex;
    let steps: string[];
    switch (op) {
      case "add":
      case "subtract": {
        result = op === "add" ? cAdd(z1, z2) : cSub(z1, z2);
        const s = op === "add" ? "+" : "−";
        steps = [
          `${op === "add" ? "Add" : "Subtract"} real parts and imaginary parts separately`,
          `Real: ${fmt(a)} ${s} ${fmt(cc)} = ${fmt(result.re)}; imaginary: ${fmt(b)} ${s} ${fmt(d)} = ${fmt(result.im)}`,
        ];
        break;
      }
      case "multiply":
        result = cMul(z1, z2);
        steps = [
          "(a + bi)(c + di) = (ac − bd) + (ad + bc)i, using i² = −1",
          `Real: ${fmt(a)}×${fmt(cc)} − ${fmt(b)}×${fmt(d)} = ${fmt(result.re)}`,
          `Imaginary: ${fmt(a)}×${fmt(d)} + ${fmt(b)}×${fmt(cc)} = ${fmt(result.im)}`,
        ];
        break;
      case "divide": {
        result = guard("z2", () => cDiv(z1, z2));
        const den = cc * cc + d * d;
        steps = [
          `Multiply top and bottom by the conjugate of z₂, ${f(conj(z2))}`,
          `Denominator: c² + d² = ${sq(cc)} + ${sq(d)} = ${fmt(den)}`,
          `Numerator: (${f(z1)})(${f(conj(z2))}) = ${f(cMul(z1, conj(z2)))}`,
          `Divide each part by ${fmt(den)}: ${f(result)}`,
        ];
        break;
      }
      case "power": {
        const k = n.n ?? 2;
        result = guard("n", () => cPow(z1, k));
        steps = [
          `De Moivre: zⁿ = rⁿ(cos nθ + i sin nθ) with r = |z| = ${fmt(modulus(z1))} and θ = ${fmt(L.tidy((arg(z1) * 180) / Math.PI))}°`,
          `rⁿ = ${fmt(modulus(z1))}^${fmt(k)} = ${fmt(modulus(z1) ** k)}, nθ = ${fmt(L.tidy((k * arg(z1) * 180) / Math.PI))}°`,
        ];
        break;
      }
      case "conjugate":
        result = conj(z1);
        steps = [
          "The conjugate flips the sign of the imaginary part: a + bi → a − bi",
        ];
        break;
      default:
        result = z1;
        steps = [];
    }
    const r = modulus(z1);
    const thetaRad = arg(z1);
    const theta = L.tidy((thetaRad * 180) / Math.PI);
    if (op === "modulus" || op === "argument" || op === "polar") {
      ensure(
        op === "modulus" || r > 0,
        "z1",
        "0 has no argument, so its angle is undefined",
      );
      const modulusSteps = [
        `|z| = √(a² + b²) = √(${sq(a)} + ${sq(b)}) = ${fmt(r)}`,
      ];
      const argSteps = [
        `arg(z) = atan2(b, a) = atan2(${fmt(b)}, ${fmt(a)}) = ${fmt(theta)}° = ${fmt(L.tidy(thetaRad))} rad`,
      ];
      const primary =
        op === "modulus"
          ? { label: "|z₁|", value: fmt(r) }
          : op === "argument"
            ? { label: "arg(z₁)", value: `${fmt(theta)}°` }
            : {
                label: "Polar form",
                value: `${fmt(r)}(cos ${fmt(theta)}° + i sin ${fmt(theta)}°)`,
              };
      return {
        rows: [
          { ...primary, primary: true },
          ...(op !== "modulus" ? [{ label: "Modulus r", value: fmt(r) }] : []),
          ...(op !== "argument" && r > 0
            ? [
                {
                  label: "Argument θ",
                  value: `${fmt(theta)}° (${fmt(L.tidy(thetaRad))} rad)`,
                },
              ]
            : []),
          ...(r > 0
            ? [
                {
                  label: "Exponential form",
                  value: `${fmt(r)}·e^(${fmt(L.tidy(thetaRad))}i)`,
                },
              ]
            : []),
          ...(op === "polar" && r > 0
            ? [{ label: "Short polar form", value: polarText(z1) }]
            : []),
        ],
        steps: uniq([...modulusSteps, ...(r > 0 ? argSteps : [])]),
      };
    }
    const label = COMPLEX_OPS.find(([v]) => v === op)![1];
    return {
      rows: [
        {
          label: op === "power" ? `z₁^${fmt(n.n ?? 2)}` : label,
          value: f(result),
          primary: true,
        },
        { label: "Modulus of result", value: fmt(modulus(result)) },
        ...(modulus(result) > 0
          ? [{ label: "Polar form of result", value: polarText(result) }]
          : []),
      ],
      steps: uniq(steps),
    };
  },
  { z1: "3+4i", op: "multiply", z2: "1-2i" },
);

// ---- Permutations and combinations ----------------------------------------------

const countInputs: InputSpec[] = [
  number("n", "Total items (n)", {
    integer: true,
    min: 0,
    max: L.MAX_N,
    placeholder: "10",
  }),
  number("r", "Items chosen (r)", {
    integer: true,
    min: 0,
    max: L.MAX_N,
    placeholder: "3",
  }),
  select("rep", "Repetition", [
    ["no", "Not allowed (each item used once)"],
    ["yes", "Allowed (items can repeat)"],
  ]),
];

const factorList = (n: number, r: number) => {
  if (r === 0) return "1 (choosing nothing)";
  const factors = Array.from({ length: Math.min(r, 6) }, (_, k) =>
    String(n - k),
  );
  return `${factors.join(" × ")}${r > 6 ? ` × … × ${n - r + 1}` : ""}`;
};

const permutationSpec = single(
  "Permutation Calculator",
  countInputs,
  ({ n, r }, c) => {
    const rep = c.rep === "yes";
    const value = guard("r", () => L.permutations(n, r, rep));
    const res = bigResult(rep ? `${n}^${r}` : `P(${n}, ${r})`, value);
    const comb = rep ? null : L.combinations(n, r);
    return {
      ...res,
      rows: [
        ...res.rows,
        ...(comb !== null
          ? [
              {
                label: `Combinations C(${n}, ${r})`,
                value:
                  comb.toString().length <= 24
                    ? L.groupIndian(comb)
                    : `≈ ${L.scientificBig(comb)}`,
              },
            ]
          : []),
      ],
      steps: rep
        ? [
            `With repetition each of the ${r} positions can be any of the ${n} items`,
            `nʳ = ${n}^${r}`,
          ]
        : uniq([
            "nPr = n! ÷ (n − r)! = n × (n − 1) × … × (n − r + 1)",
            `P(${n}, ${r}) = ${factorList(n, r)}`,
            `Order matters, so each group of ${r} is counted ${r}! times compared with combinations`,
          ]),
    };
  },
  { n: "10", r: "3", rep: "no" },
);

const combinationSpec = single(
  "Combination Calculator",
  countInputs,
  ({ n, r }, c) => {
    const rep = c.rep === "yes";
    const value = guard("r", () => L.combinations(n, r, rep));
    const res = bigResult(
      rep ? `C(${n} + ${r} − 1, ${r})` : `C(${n}, ${r})`,
      value,
    );
    const perm = rep ? null : L.permutations(n, r);
    return {
      ...res,
      rows: [
        ...res.rows,
        ...(perm !== null
          ? [
              {
                label: `Permutations P(${n}, ${r})`,
                value:
                  perm.toString().length <= 24
                    ? L.groupIndian(perm)
                    : `≈ ${L.scientificBig(perm)}`,
              },
            ]
          : []),
      ],
      steps: rep
        ? uniq([
            "With repetition (multisets): C(n + r − 1, r) = (n + r − 1)! ÷ (r! (n − 1)!)",
            `C(${n + r - 1}, ${r}) = ${L.groupIndian(value).length < 40 ? L.groupIndian(value) : L.scientificBig(value)}`,
          ])
        : uniq([
            "nCr = n! ÷ (r! (n − r)!) = nPr ÷ r!",
            `C(${n}, ${r}) = (${factorList(n, r)}) ÷ ${r}!`,
            `Symmetry: C(${n}, ${r}) = C(${n}, ${n - r}), since choosing what to take equals choosing what to leave`,
          ]),
    };
  },
  { n: "10", r: "3", rep: "no" },
);

// ---- Probability -------------------------------------------------------------------

const prob = (
  id: string,
  label: string,
  extra: Partial<NumberInput> = {},
): NumberInput =>
  number(id, label, {
    min: 0,
    max: 1,
    placeholder: "0.5",
    hint: "Between 0 and 1, e.g. 0.25 for 25%",
    ...extra,
  });

function gcdInt(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

const probabilitySpec: FormulaSpec = {
  title: "Probability Calculator",
  modeLegend: "Type of problem",
  modes: [
    {
      id: "single",
      label: "Single event",
      inputs: [
        number("fav", "Favourable outcomes", {
          integer: true,
          min: 0,
          max: 1e12,
          placeholder: "1",
        }),
        number("total", "Total equally likely outcomes", {
          integer: true,
          min: 1,
          max: 1e12,
          placeholder: "6",
        }),
      ],
      example: { fav: "1", total: "6" },
      compute: ({ fav, total }) => {
        const r = guard("fav", () => L.singleEvent(fav, total));
        const g = gcdInt(fav, total) || 1;
        const frac = fav === 0 ? "0" : `${fav / g}/${total / g}`;
        return {
          rows: [
            { label: "P(A)", value: `${frac} ≈ ${fmt(r.p, 6)}`, primary: true },
            { label: "As a percentage", value: pct(r.p) },
            { label: "P(not A)", value: `${fmt(r.notP, 6)} (${pct(r.notP)})` },
            {
              label: "Odds for A",
              value: `${fmt(fav / g)} : ${fmt((total - fav) / g)}`,
            },
            {
              label: "Odds against A",
              value: `${fmt((total - fav) / g)} : ${fmt(fav / g)}`,
            },
          ],
          steps: [
            `P(A) = favourable ÷ total = ${fmt(fav)} ÷ ${fmt(total)} = ${frac}`,
            `P(not A) = 1 − P(A) = ${fmt(r.notP, 6)}`,
          ],
        };
      },
    },
    {
      id: "two",
      label: "Two events (A and B, A or B)",
      inputs: [
        prob("pa", "P(A)"),
        prob("pb", "P(B)"),
        select("rel", "How are A and B related?", [
          ["independent", "Independent (one does not affect the other)"],
          ["exclusive", "Mutually exclusive (cannot both happen)"],
          ["overlap", "I know P(A and B)"],
        ]),
        prob("pab", "P(A and B)", {
          optional: true,
          hint: "Only for “I know P(A and B)”",
        }),
      ],
      example: { pa: "0.5", pb: "0.4", rel: "independent" },
      compute: ({ pa, pb, pab }, c) => {
        const rel = c.rel as L.Relation;
        if (rel === "overlap")
          ensure(pab !== undefined, "pab", "Enter P(A and B)");
        const r = guard(rel === "overlap" ? "pab" : "pb", () =>
          L.twoEvents(pa, pb, rel, pab),
        );
        const andStep =
          rel === "independent"
            ? `Independent: P(A and B) = P(A) × P(B) = ${fmt(pa)} × ${fmt(pb)} = ${fmt(r.and)}`
            : rel === "exclusive"
              ? "Mutually exclusive: P(A and B) = 0"
              : `Given: P(A and B) = ${fmt(r.and)}`;
        return {
          rows: [
            {
              label: "P(A and B)",
              value: `${fmt(r.and, 8)} (${pct(r.and)})`,
              primary: rel !== "exclusive",
            },
            {
              label: "P(A or B)",
              value: `${fmt(r.or, 8)} (${pct(r.or)})`,
              primary: rel === "exclusive",
            },
            { label: "P(exactly one of A, B)", value: fmt(r.exactlyOne, 8) },
            { label: "P(neither A nor B)", value: fmt(r.neither, 8) },
            { label: "P(not A)", value: fmt(r.notA, 8) },
            { label: "P(not B)", value: fmt(r.notB, 8) },
            ...(r.aGivenB !== null
              ? [{ label: "P(A given B)", value: fmt(r.aGivenB, 8) }]
              : []),
          ],
          steps: [
            andStep,
            `Addition rule: P(A or B) = P(A) + P(B) − P(A and B) = ${fmt(pa)} + ${fmt(pb)} − ${fmt(r.and)} = ${fmt(r.or)}`,
            `P(neither) = 1 − P(A or B) = ${fmt(r.neither)}`,
          ],
        };
      },
    },
    {
      id: "trials",
      label: "At least once in n trials",
      inputs: [
        prob("p", "Probability in one trial (p)", { placeholder: "0.1" }),
        number("n", "Number of trials (n)", {
          integer: true,
          min: 1,
          max: 1e9,
          placeholder: "10",
        }),
      ],
      example: { p: "0.1", n: "10" },
      compute: ({ p, n }) => {
        const r = guard("p", () => L.atLeastOnce(p, n));
        const trials = (t: number | null) =>
          t === null ? "Never (p = 0)" : `${fmt(t)} trials`;
        return {
          rows: [
            {
              label: "P(at least once)",
              value: `${fmt(r.atLeastOnce, 8)} (${pct(r.atLeastOnce)})`,
              primary: true,
            },
            {
              label: "P(never)",
              value: `${fmt(r.never, 8)} (${pct(r.never)})`,
            },
            { label: "Expected number of successes", value: fmt(r.expected) },
            { label: "Trials for a 50% chance", value: trials(r.trialsFor50) },
            { label: "Trials for a 95% chance", value: trials(r.trialsFor95) },
          ],
          steps: [
            `P(never in one trial) = 1 − p = ${fmt(1 - p)}`,
            `P(never in ${fmt(n)} independent trials) = (1 − p)ⁿ = ${fmt(1 - p)}^${fmt(n)} = ${fmt(r.never, 8)}`,
            `P(at least once) = 1 − ${fmt(r.never, 8)} = ${fmt(r.atLeastOnce, 8)}`,
          ],
          note: "Assumes the trials are independent and p is the same every time.",
        };
      },
    },
  ],
};

// ---- Equation solver -----------------------------------------------------------------

const coef = (id: string, label: string, placeholder: string): NumberInput =>
  number(id, label, { placeholder, min: -1e12, max: 1e12 });

function systemMode(n: 2 | 3) {
  const names = ["x", "y", "z"].slice(0, n);
  const letters = ["a", "b", "c"].slice(0, n);
  const inputs: NumberInput[] = [];
  const sample =
    n === 2
      ? [
          [2, 3, 8],
          [1, -1, -1],
        ]
      : [
          [1, 1, 1, 6],
          [2, -1, 1, 3],
          [1, 2, -1, 2],
        ];
  const example: Record<string, string> = {};
  for (let i = 1; i <= n; i++) {
    letters.forEach((l, j) => {
      inputs.push(
        coef(
          `${l}${i}`,
          `Eq ${i}: coefficient of ${names[j]}`,
          String(sample[i - 1][j]),
        ),
      );
      example[`${l}${i}`] = String(sample[i - 1][j]);
    });
    inputs.push(
      coef(`d${i}`, `Eq ${i}: right-hand side`, String(sample[i - 1][n])),
    );
    example[`d${i}`] = String(sample[i - 1][n]);
  }
  return {
    id: `system${n}`,
    label: `${n} equations, ${n} unknowns`,
    inputs,
    example,
    compute: (v: Record<string, number>): FormulaResult => {
      const rows = Array.from({ length: n }, (_, i) => [
        ...letters.map((l) => v[`${l}${i + 1}`]),
        v[`d${i + 1}`],
      ]);
      const written = rows.map((row) => {
        const terms = row
          .slice(0, n)
          .map((k, j) =>
            k === 0
              ? ""
              : `${k < 0 ? "− " : "+ "}${Math.abs(k) === 1 ? "" : fmt(Math.abs(k))}${names[j]}`,
          )
          .filter(Boolean)
          .join(" ")
          .replace(/^\+ /, "")
          .replace(/^− /, "−");
        return `${terms || "0"} = ${fmt(row[n])}`;
      });
      const s = L.solveSystem(rows, names);
      const D = L.det(rows.map((r) => r.slice(0, n)));
      const steps = [`The system: ${written.join("; ")}`, ...s.steps];
      const detRow = {
        label: "Determinant of coefficients",
        value: fmt(L.tidy(D)),
      };
      if (s.kind === "unique") {
        const values = s.values!;
        return {
          rows: [
            {
              label: "Solution",
              value: values
                .map((q, j) => `${names[j]} = ${formatQAuto(q, 16)}`)
                .join(", "),
              primary: true,
            },
            ...values
              .map((q, j) => ({
                label: `${names[j]} (decimal)`,
                value: fmt(toNumber(q)),
                whole: q.d === BigInt(1),
              }))
              .filter((row) => !row.whole)
              .map(({ label, value }) => ({ label, value })),
            detRow,
          ],
          steps: uniq(steps),
        };
      }
      return {
        rows: [
          {
            label: "Solution",
            value:
              s.kind === "none" ? "No solution" : "Infinitely many solutions",
            primary: true,
          },
          ...(s.general
            ? [{ label: "General solution", value: s.general.join(", ") }]
            : []),
          detRow,
        ],
        steps: uniq(steps),
        note:
          s.kind === "none"
            ? "The equations are inconsistent: for example, two parallel lines (or planes) never meet."
            : "The equations are dependent: at least one is a combination of the others, so they describe the same line or plane.",
      };
    },
  };
}

const equationSolverSpec: FormulaSpec = {
  title: "Equation Solver",
  modeLegend: "Equation type",
  modes: [
    {
      id: "linear",
      label: "Linear equation in x",
      inputs: [
        text("eq", "Equation", {
          placeholder: "3x + 5 = 2x - 7",
          default: "3x + 5 = 2x - 7",
          hint: "Use x as the variable. Brackets, fractions like x/2 and decimals are fine.",
        }),
      ],
      example: { eq: "3x + 5 = 2x - 7" },
      compute: (_, c) => {
        const s = guard("eq", () => L.solveLinearEquation(c.eq));
        const value =
          s.kind === "unique"
            ? s.x!.d === BigInt(1)
              ? formatQ(s.x!)
              : `${formatQ(s.x!)} ≈ ${fmt(toNumber(s.x!))}`
            : s.kind === "none"
              ? "No solution"
              : "Every x (infinitely many solutions)";
        return {
          rows: [{ label: "x", value, primary: true }],
          steps: uniq(s.steps),
        };
      },
    },
    systemMode(2),
    systemMode(3),
  ],
};

// ---- Quadratic -------------------------------------------------------------------

const quadraticSpec = single(
  "Quadratic Equation Calculator",
  [
    number("a", "a (coefficient of x²)", { placeholder: "1" }),
    number("b", "b (coefficient of x)", { placeholder: "-3" }),
    number("c", "c (constant)", { placeholder: "2" }),
  ],
  ({ a, b, c }) => {
    const r = guard("a", () => L.quadratic(a, b, c));
    const D = r.discriminant;
    let roots: string;
    if (r.kind === "complex")
      roots = `x = ${fmt(r.complex!.re)} ± ${fmt(r.complex!.im)}i`;
    else if (r.kind === "one real")
      roots = `x = ${fmt(r.roots[0])} (double root)`;
    else roots = `x = ${fmt(r.roots[0])} or x = ${fmt(r.roots[1])}`;
    const exact = r.exactRoots?.join(" or ");
    const steps = [
      `Equation: ${formatPolynomial([c, b, a])} = 0`,
      `Discriminant D = b² − 4ac = (${fmt(b)})² − 4 × ${fmt(a)} × ${fmt(c)} = ${fmt(D)}`,
      D > 0
        ? "D > 0, so there are two different real roots"
        : D === 0
          ? "D = 0, so there is one repeated real root"
          : "D < 0, so the roots are a pair of complex conjugates",
      `x = (−b ± √D) ÷ 2a = (${fmt(-b)} ± √${D < 0 ? `(${fmt(D)})` : fmt(D)}) ÷ ${fmt(2 * a)}`,
      ...(exact ? [`Exact form: x = ${exact}`] : []),
      `Vertex: x = −b/2a = ${fmt(r.vertex.x)}, y = c − b²/4a = ${fmt(r.vertex.y)}`,
    ];
    return {
      rows: [
        { label: "Roots", value: roots, primary: true },
        ...(exact ? [{ label: "Exact roots", value: `x = ${exact}` }] : []),
        { label: "Discriminant (b² − 4ac)", value: fmt(D) },
        {
          label: "Vertex (h, k)",
          value: `(${fmt(r.vertex.x)}, ${fmt(r.vertex.y)})`,
        },
        { label: "Axis of symmetry", value: `x = ${fmt(r.vertex.x)}` },
        {
          label: a > 0 ? "Minimum value" : "Maximum value",
          value: fmt(r.vertex.y),
        },
        ...(r.factored ? [{ label: "Factored form", value: r.factored }] : []),
        { label: "Sum of roots (−b/a)", value: fmt(L.tidy(-b / a)) },
        { label: "Product of roots (c/a)", value: fmt(L.tidy(c / a)) },
      ],
      steps: uniq(steps),
    };
  },
  { a: "1", b: "-3", c: "2" },
);

// ---- Polynomials ----------------------------------------------------------------------

const POLY_OPS: [string, string][] = [
  ["add", "P + Q"],
  ["subtract", "P − Q"],
  ["multiply", "P × Q"],
  ["divide", "P ÷ Q (long division)"],
  ["evaluate", "Evaluate P(x)"],
  ["derivative", "Derivative P′(x)"],
  ["roots", "Roots of P(x) = 0"],
];

const polynomialSpec = single(
  "Polynomial Calculator",
  [
    text("p", "Polynomial P(x)", {
      placeholder: "x^3 - 6x^2 + 11x - 6",
      default: "x^3 - 6x^2 + 11x - 6",
      hint: "Terms like 3x^2, -x and 5. Powers up to 20.",
    }),
    select("op", "Operation", POLY_OPS, "roots"),
    text("q", "Polynomial Q(x)", {
      placeholder: "x - 1",
      optional: true,
      hint: "Needed for +, −, × and ÷",
    }),
    number("x", "Value of x (for evaluate)", {
      optional: true,
      placeholder: "2",
    }),
  ],
  (n, c) => {
    const P = guard("p", () => parsePolynomial(c.p));
    const op = c.op;
    let Q: Poly = [0];
    if (["add", "subtract", "multiply", "divide"].includes(op)) {
      ensure(Boolean(c.q), "q", "Enter the second polynomial Q(x)");
      Q = guard("q", () => parsePolynomial(c.q));
    }
    const fp = formatPolynomial;
    const degreeText = (p: Poly) => {
      const d = degree(p);
      return d === -Infinity ? "None (zero polynomial)" : String(d);
    };
    switch (op) {
      case "add":
      case "subtract":
      case "multiply": {
        const r =
          op === "multiply"
            ? multiplyPoly(P, Q)
            : addPoly(P, Q, op === "subtract");
        const label = POLY_OPS.find(([v]) => v === op)![1];
        return {
          rows: [
            { label, value: fp(r), primary: true },
            { label: "Degree of result", value: degreeText(r) },
          ],
          steps: uniq([
            `P(x) = ${fp(P)}`,
            `Q(x) = ${fp(Q)}`,
            op === "multiply"
              ? "Multiply every term of P by every term of Q (add the powers), then collect like terms"
              : `${op === "add" ? "Add" : "Subtract"} the coefficients of matching powers of x`,
          ]),
        };
      }
      case "divide": {
        const r = guard("q", () => dividePoly(P, Q));
        return {
          rows: [
            { label: "Quotient", value: fp(r.quotient), primary: true },
            { label: "Remainder", value: fp(r.remainder) },
          ],
          steps: uniq([
            ...r.steps,
            `So (${fp(P)}) = (${fp(Q)}) × (${fp(r.quotient)}) + (${fp(r.remainder)})`,
          ]),
        };
      }
      case "evaluate": {
        ensure(n.x !== undefined, "x", "Enter the value of x");
        const value = evaluatePoly(P, n.x);
        ensure(Number.isFinite(value), "x", "The value is too large");
        return {
          rows: [
            {
              label: `P(${fmt(n.x)})`,
              value: fmt(L.tidy(value)),
              primary: true,
            },
          ],
          steps: uniq([
            "Horner's method: work from the highest power down, multiplying by x and adding the next coefficient",
            ...hornerSteps(P, n.x),
          ]),
        };
      }
      case "derivative": {
        const d = derivativePoly(P);
        return {
          rows: [{ label: "P′(x)", value: fp(d), primary: true }],
          steps: [
            "Power rule on each term: d/dx (a·xⁿ) = n·a·xⁿ⁻¹; constants become 0",
          ],
        };
      }
      default: {
        const deg = degree(P);
        ensure(
          deg >= 1,
          "p",
          "The polynomial needs at least one x term to have roots",
        );
        ensure(
          deg <= MAX_ROOT_DEGREE,
          "p",
          `Root finding works up to degree ${MAX_ROOT_DEGREE}`,
        );
        const real = realRoots(P);
        const complex = complexRoots(P);
        const steps: string[] = [`P(x) = ${fp(P)}, degree ${deg}`];
        if (deg === 1)
          steps.push("Linear: x = −(constant) ÷ (coefficient of x)");
        else if (deg === 2)
          steps.push(
            "Quadratic: x = (−b ± √(b² − 4ac)) ÷ 2a (computed numerically here)",
          );
        else
          steps.push(
            "Find where P′(x) = 0 to split the line into pieces where P only rises or only falls",
            "Each piece holds at most one real root; it is located by bisection to full precision",
            "Non-real roots come from the Durand–Kerner method and appear as conjugate pairs a ± bi",
          );
        for (const x of real)
          steps.push(
            `Check: P(${fmt(x)}) ≈ ${fmt(L.tidy(evaluatePoly(P, x)))}`,
          );
        return {
          rows: [
            {
              label: "Real roots",
              value: real.length ? real.map((x) => fmt(x)).join(", ") : "None",
              primary: true,
            },
            ...(complex.length
              ? [
                  {
                    label: "Complex roots",
                    value: complex
                      .map((z) => `${fmt(z.re)} ± ${fmt(z.im)}i`)
                      .join(", "),
                  },
                ]
              : []),
            { label: "Degree", value: String(deg) },
          ],
          steps: uniq(steps),
          note: "Roots are found numerically and shown to 10 significant figures. Repeated roots are listed once.",
        };
      }
    }
  },
  { p: "x^3 - 6x^2 + 11x - 6", op: "roots" },
);

// ---- Derivative -------------------------------------------------------------------------

const PRIMES = ["′", "″", "‴"];

const derivativeSpec = single(
  "Derivative Calculator",
  [
    text("f", "Function f(x)", {
      placeholder: "x^2 * sin(x)",
      default: "x^2 * sin(x)",
      hint: "Use x, + − * / ^, brackets and sin, cos, tan, asin, acos, atan, sinh, cosh, tanh, ln, log, log2, sqrt, cbrt, abs, exp, pi, e",
    }),
    select("order", "Order", [
      ["1", "First derivative f′(x)"],
      ["2", "Second derivative f″(x)"],
      ["3", "Third derivative f‴(x)"],
    ]),
    number("at", "Evaluate at x = (optional)", {
      optional: true,
      placeholder: "1",
    }),
  ],
  (n, c) => {
    const order = Number(c.order);
    const r = guard("f", () => differentiate(c.f, order));
    const mark = PRIMES[order - 1];
    const rows = [
      { label: `f${mark}(x)`, value: r.display[order - 1], primary: true },
    ];
    const steps = [
      `f(x) = ${r.input}`,
      ...r.rules.map((s) => `Rule used: ${s}`),
    ];
    if (order > 1)
      r.display
        .slice(0, order - 1)
        .forEach((dText, i) => steps.push(`f${PRIMES[i]}(x) = ${dText}`));
    steps.push(`f${mark}(x) = ${r.display[order - 1]}`);
    if (n.at !== undefined) {
      const fx = evaluateAt(c.f, n.at);
      const dx = evaluateAt(r.orders[order - 1], n.at);
      ensure(
        Number.isFinite(dx),
        "at",
        `f${mark}(x) is undefined at x = ${fmt(n.at)}`,
      );
      rows.push({
        label: `f${mark}(${fmt(n.at)})`,
        value: fmt(L.tidy(dx)),
        primary: false,
      });
      if (Number.isFinite(fx))
        rows.push({
          label: `f(${fmt(n.at)})`,
          value: fmt(L.tidy(fx)),
          primary: false,
        });
      if (order === 1 && Number.isFinite(fx)) {
        const m = L.tidy(dx);
        const k = L.tidy(fx - dx * n.at);
        rows.push({
          label: "Tangent line",
          value: `y = ${m === 0 ? fmt(k) : `${fmt(m)}x ${k < 0 ? "−" : "+"} ${fmt(Math.abs(k))}`}`,
          primary: false,
        });
      }
    }
    return {
      rows,
      steps: uniq(steps),
      note: "Trigonometric functions use radians, as in calculus.",
    };
  },
  { f: "x^2 * sin(x)", order: "1", at: "1" },
);

// ---- Integral ------------------------------------------------------------------------------

const integralSpec = single(
  "Integral Calculator",
  [
    text("f", "Function f(x)", {
      placeholder: "x^2",
      default: "x^2",
      hint: "Same syntax as the scientific calculator, with x as the variable. Angles in radians.",
    }),
    text("a", "Lower limit (a)", {
      placeholder: "0",
      default: "0",
      maxLength: 40,
      hint: "A number, an expression like pi/2, or -inf",
    }),
    text("b", "Upper limit (b)", {
      placeholder: "3",
      default: "3",
      maxLength: 40,
      hint: "A number, an expression like pi, or inf",
    }),
  ],
  (_, c) => {
    const node = guard("f", () => parse(c.f, ["x"]));
    const fn = guard("f", () => compileFunction(c.f).f);
    const a = guard("a", () => parseLimit(c.a));
    const b = guard("b", () => parseLimit(c.b));
    const r = guard("f", () => integrate(fn, a, b));
    const rows = [
      {
        label: `∫ f(x) dx from ${c.a.trim()} to ${c.b.trim()}`,
        value: fmt(L.tidy(r.value)),
        primary: true,
      },
      {
        label: "Estimated error",
        value: `± ${formatDecimal(r.errorEstimate, true, 2)}`,
      },
    ];
    const steps = [
      "Adaptive Gauss–Kronrod quadrature: each piece is estimated with a 15-point rule and a 7-point rule; the difference is the error estimate",
      `The piece with the largest error is halved until the total error is tiny (${r.intervals} piece${r.intervals === 1 ? "" : "s"} used)`,
    ];
    if (!Number.isFinite(a) || !Number.isFinite(b))
      steps.unshift(
        "An infinite limit is handled by substituting x = t/(1 − t), which maps it to a finite interval",
      );
    const poly =
      Number.isFinite(a) && Number.isFinite(b) ? toPolynomial(node) : null;
    if (poly) {
      const anti = polynomialAntiderivative(poly);
      const F = (x: number) => evaluatePoly(anti.coefficients, x);
      const exact = L.tidy(F(b) - F(a));
      rows.push({ label: "Antiderivative F(x)", value: anti.text });
      rows.push({ label: "Exact value F(b) − F(a)", value: fmt(exact) });
      steps.push(
        `f(x) is a polynomial, so integrate term by term: ∫ xⁿ dx = xⁿ⁺¹/(n + 1)`,
        `F(x) = ${anti.text}`,
        `F(${fmt(b)}) − F(${fmt(a)}) = ${fmt(L.tidy(F(b)))} − ${fmt(L.tidy(F(a)))} = ${fmt(exact)}`,
      );
    }
    return {
      rows,
      steps: uniq(steps),
      note: poly
        ? undefined
        : "This is a numerical value. The calculator does not find symbolic antiderivatives except for polynomials.",
    };
  },
  { f: "x^2", a: "0", b: "3" },
);

// ---- Export ------------------------------------------------------------------------------

export const advancedMathSpecs: Record<string, FormulaSpec> = {
  "trigonometry-calculator": trigonometrySpec,
  "inverse-trigonometry-calculator": inverseTrigSpec,
  "logarithm-calculator": logarithmSpec,
  "exponent-calculator": exponentSpec,
  "matrix-calculator": matrixSpec,
  "complex-number-calculator": complexSpec,
  "permutation-calculator": permutationSpec,
  "combination-calculator": combinationSpec,
  "probability-calculator": probabilitySpec,
  "equation-solver": equationSolverSpec,
  "quadratic-equation-calculator": quadraticSpec,
  "polynomial-calculator": polynomialSpec,
  "derivative-calculator": derivativeSpec,
  "integral-calculator": integralSpec,
};
