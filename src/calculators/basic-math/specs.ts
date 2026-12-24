import { num } from "../formula/format";
import type {
  FormulaResult,
  FormulaSpec,
  InputSpec,
  SelectInput,
  TextInput,
} from "../formula/types";
import { FieldError, single } from "../formula/types";
import {
  average,
  cmp,
  type Dec,
  decimalArithmetic,
  expandFraction,
  factorial,
  factorialTrailingZeros,
  factorTable,
  formatAuto,
  formatDec,
  formatFraction,
  formatMixed,
  formatScientific,
  fractionArithmetic,
  fractionToFixed,
  fromBigInt,
  groupIndian,
  hcfOf,
  hcfSteps,
  integerRoot,
  lcmOf,
  lcmSteps,
  MAX_FACTORIAL,
  MAX_INTEGERS,
  MAX_SAFE,
  modulo,
  mul,
  type Operation,
  OPERATION_SYMBOL,
  parseDecimal,
  parseFraction,
  parseIntegerList,
  primeReport,
  radicalForm,
  roundSignificant,
  roundTo,
  type RoundingMode,
  fromNumber,
  absBig,
  sub,
  ZERO,
} from "./logic";

// ---------- Shared helpers ----------

const fractionField = (id: string, label: string, placeholder: string) =>
  ({
    id,
    label,
    kind: "text",
    placeholder,
    maxLength: 60,
    code: true,
    hint: "A fraction (3/4), mixed number (1 1/2), whole number or decimal",
  }) satisfies TextInput;

const decimalField = (id: string, label: string, placeholder: string) =>
  ({
    id,
    label,
    kind: "text",
    placeholder,
    maxLength: 120,
    code: true,
    hint: "Digits with an optional decimal point; commas are ignored",
  }) satisfies TextInput;

function readDecimal(c: Record<string, string>, id: string, label: string) {
  const d = parseDecimal(c[id] ?? "");
  if (!d)
    throw new FieldError(
      id,
      `${label} must be a number such as 12.75, -0.004 or 1e-6`,
    );
  return d;
}

function readFraction(c: Record<string, string>, id: string, label: string) {
  let f;
  try {
    f = parseFraction(c[id] ?? "");
  } catch (e) {
    throw new FieldError(id, (e as Error).message);
  }
  if (!f)
    throw new FieldError(
      id,
      `${label} must be a fraction such as 3/4, 1 1/2, -2/3 or 0.75`,
    );
  return f;
}

const operationSelect: SelectInput = {
  id: "op",
  label: "Operation",
  kind: "select",
  default: "add",
  options: [
    { value: "add", label: "Add (+)" },
    { value: "subtract", label: "Subtract (−)" },
    { value: "multiply", label: "Multiply (×)" },
    { value: "divide", label: "Divide (÷)" },
  ],
};

const MODE_LABELS: Record<RoundingMode, string> = {
  "half-up": "Half up (5 rounds away from zero)",
  "half-even": "Half to even (banker's rounding)",
  "half-down": "Half down (5 rounds towards zero)",
  up: "Up (away from zero)",
  down: "Down (towards zero, truncate)",
  ceiling: "Ceiling (towards +∞)",
  floor: "Floor (towards −∞)",
};
const ROUNDING_MODES = Object.keys(MODE_LABELS) as RoundingMode[];

const roundingModeSelect: SelectInput = {
  id: "rounding",
  label: "Rounding mode",
  kind: "select",
  default: "half-up",
  options: ROUNDING_MODES.map((value) => ({
    value,
    label: MODE_LABELS[value],
  })),
};

const show = (d: Dec, minPlaces = 0) => formatDec(d, { minPlaces });

// ---------- Fraction ----------

const fractionSpec: FormulaSpec = single(
  "Fraction Calculator",
  [
    fractionField("a", "First fraction", "1 1/2"),
    operationSelect,
    fractionField("b", "Second fraction", "3/4"),
  ],
  (_n, c) => {
    const a = readFraction(c, "a", "First fraction");
    const b = readFraction(c, "b", "Second fraction");
    const op = c.op as Operation;
    if (op === "divide" && b.n === ZERO)
      throw new FieldError("b", "Cannot divide by zero");
    const { result, steps } = fractionArithmetic(a, op, b);
    const expansion = expandFraction(result);
    return {
      rows: [
        {
          label: "Result (simplified)",
          value: formatFraction(result),
          primary: true,
        },
        { label: "Mixed number", value: formatMixed(result) },
        { label: "Decimal", value: expansion.text },
        {
          label: "Decimal (4 places)",
          value: fractionToFixed(result, 4),
        },
      ],
      steps: [
        `${formatFraction(a)} ${OPERATION_SYMBOL[op]} ${formatFraction(b)}`,
        ...steps,
        `As a mixed number: ${formatMixed(result)}`,
      ],
      note:
        expansion.kind === "recurring"
          ? "Digits in brackets repeat forever, e.g. 0.1(6) = 0.16666…"
          : undefined,
    };
  },
  { a: "1 1/2", op: "add", b: "3/4" },
);

// ---------- Decimal ----------

const decimalSpec: FormulaSpec = single(
  "Decimal Calculator",
  [
    decimalField("a", "First number", "0.1"),
    operationSelect,
    decimalField("b", "Second number", "0.2"),
    {
      id: "places",
      label: "Round to decimal places",
      min: 0,
      max: 50,
      integer: true,
      optional: true,
      placeholder: "Exact",
      hint: "Leave empty for the exact result",
    },
  ],
  (n, c) => {
    const a = readDecimal(c, "a", "First number");
    const b = readDecimal(c, "b", "Second number");
    const op = c.op as Operation;
    if (op === "divide" && b.m === ZERO)
      throw new FieldError("b", "Cannot divide by zero");
    const out = decimalArithmetic(a, op, b);
    const line = `${show(a)} ${OPERATION_SYMBOL[op]} ${show(b)}`;
    const rows: FormulaResult["rows"] = [];
    const steps = [line];
    let exactText: string;
    let rounded: string;
    if ("d" in out) {
      const exp = expandFraction(out, 60);
      exactText = exp.text;
      rounded = fractionToFixed(out, n.places ?? 20);
      steps.push(
        `As a fraction: ${formatFraction(out)}`,
        exp.kind === "terminating"
          ? `${line} = ${exp.text} exactly`
          : exp.kind === "recurring"
            ? `The decimal repeats: ${exp.text} (bracketed digits repeat)`
            : `The decimal does not end within 60 digits: ${exp.text}`,
      );
    } else {
      exactText = show(out);
      rounded =
        n.places === undefined
          ? exactText
          : show(roundTo(out, n.places, "half-up"), n.places);
      steps.push(`${line} = ${exactText} exactly (no floating-point error)`);
    }
    rows.push({
      label:
        n.places === undefined
          ? "Result"
          : `Result (${n.places} decimal places)`,
      value: n.places === undefined && "d" in out ? exactText : rounded,
      primary: true,
    });
    if (n.places !== undefined) {
      rows.push({ label: "Exact result", value: exactText });
      steps.push(`Rounded half up to ${n.places} places: ${rounded}`);
    }
    if ("d" in out)
      rows.push({ label: "As a fraction", value: formatFraction(out) });
    return {
      rows,
      steps,
      note: "This calculator works on exact decimals, so 0.1 + 0.2 = 0.3 (not 0.30000000000000004 as in many programs).",
    };
  },
  { a: "0.1", op: "add", b: "0.2" },
);

// ---------- Average ----------

const averageSpec: FormulaSpec = single(
  "Average Calculator",
  [
    {
      id: "values",
      label: "Numbers",
      kind: "text",
      multiline: true,
      placeholder: "12, 15, 18, 20, 25",
      hint: "Separate with commas, spaces or new lines (up to 10,000 values)",
    },
    {
      id: "weights",
      label: "Weights (optional)",
      kind: "text",
      multiline: true,
      optional: true,
      placeholder: "1, 2, 2, 1, 1",
      hint: "One weight per number, in the same order, for a weighted average",
    },
  ],
  (_n, c) => {
    let r;
    try {
      r = average(c.values, c.weights);
    } catch (e) {
      const msg = (e as Error).message;
      throw new FieldError(
        /weight/i.test(msg) && c.weights ? "weights" : "values",
        msg,
      );
    }
    const rows = [
      {
        label: r.weighted ? "Weighted average" : "Average (mean)",
        value: num(r.weighted ? r.weighted.mean : r.mean, 6),
        primary: true,
      },
      ...(r.weighted
        ? [{ label: "Simple average (mean)", value: num(r.mean, 6) }]
        : []),
      { label: "Sum", value: num(r.sum, 6) },
      { label: "Count", value: num(r.count, 0) },
      { label: "Median", value: num(r.median, 6) },
      { label: "Smallest", value: num(r.min, 6) },
      { label: "Largest", value: num(r.max, 6) },
    ];
    const steps = [
      `Sum = ${num(r.sum, 6)}`,
      `Count = ${r.count}`,
      `Mean = sum ÷ count = ${num(r.sum, 6)} ÷ ${r.count} = ${num(r.mean, 6)}`,
    ];
    if (r.weighted)
      steps.push(
        `Weighted average = Σ(value × weight) ÷ Σweight = ${num(r.weighted.mean * r.weighted.weightSum, 6)} ÷ ${num(r.weighted.weightSum, 6)} = ${num(r.weighted.mean, 6)}`,
      );
    return { rows, steps };
  },
  { values: "12, 15, 18, 20, 25" },
);

// ---------- Powers ----------

function powerSpec(title: string, k: 2 | 3): FormulaSpec {
  const name = k === 2 ? "Square" : "Cube";
  const sup = k === 2 ? "²" : "³";
  return single(
    title,
    [
      {
        id: "x",
        label: "Number",
        placeholder: k === 2 ? "12.5" : "4",
        min: -1e100,
        max: 1e100,
      },
    ],
    ({ x }) => {
      const d = fromNumber(x);
      const value = k === 2 ? mul(d, d) : mul(mul(d, d), d);
      const exact = formatAuto(value, 40);
      const rows: FormulaResult["rows"] = [
        { label: `${name} (x${sup})`, value: exact, primary: true },
        { label: "Scientific notation", value: formatScientific(value, 10) },
      ];
      if (k === 2)
        rows.push({ label: "Cube (x³)", value: formatAuto(mul(value, d)) });
      else rows.push({ label: "Square (x²)", value: formatAuto(mul(d, d)) });
      return {
        rows,
        steps: [
          `x${sup} = ${Array(k).fill(show(d)).join(" × ")}`,
          `= ${exact}`,
        ],
      };
    },
    { x: k === 2 ? "12.5" : "4" },
  );
}

// ---------- Roots ----------

function rootSpec(title: string, k: 2 | 3): FormulaSpec {
  const symbol = k === 2 ? "√" : "∛";
  return single(
    title,
    [
      {
        id: "x",
        label: "Number",
        placeholder: k === 2 ? "72" : "54",
        min: k === 2 ? 0 : -1e300,
        max: 1e300,
        hint:
          k === 2
            ? "Whole numbers also get the simplified radical form, e.g. √72 = 6√2"
            : "Negative numbers have a real cube root, e.g. ∛−8 = −2",
      },
    ],
    ({ x }) => {
      const root = k === 2 ? Math.sqrt(x) : Math.cbrt(x);
      const radical = radicalForm(x, k);
      const isWhole = Number.isInteger(x) && Math.abs(x) <= MAX_SAFE;
      const big = isWhole ? BigInt(Math.abs(x)) : ZERO;
      const r = isWhole ? integerRoot(big, k) : ZERO;
      const perfect = isWhole && r ** BigInt(k) === big;
      const rows: FormulaResult["rows"] = [
        {
          label: `${symbol}${num(x, 10)}`,
          value: perfect
            ? `${x < 0 ? "−" : ""}${groupIndian(r.toString())}`
            : num(root, 10),
          primary: true,
        },
      ];
      const steps: string[] = [];
      if (radical !== null) {
        rows.push({ label: "Simplified radical form", value: radical });
        rows.push({
          label: k === 2 ? "Perfect square?" : "Perfect cube?",
          value: perfect ? "Yes" : "No",
        });
        if (!perfect && x !== 0) {
          const lower = (r ** BigInt(k)).toString();
          const upper = ((r + BigInt(1)) ** BigInt(k)).toString();
          steps.push(
            `${groupIndian(lower)} < ${num(Math.abs(x), 0)} < ${groupIndian(upper)}, so the root lies between ${r} and ${r + BigInt(1)}`,
          );
          if (radical.includes(symbol) && !radical.startsWith(symbol))
            steps.push(
              `Take out the largest ${k === 2 ? "square" : "cube"} factor: ${symbol}${num(x, 0)} = ${radical}`,
            );
        }
      }
      steps.push(`${symbol}${num(x, 10)} ≈ ${num(root, 10)}`);
      const shown = root < 0 ? `(${num(root, 10)})` : num(root, 10);
      steps.push(
        `Check: ${shown}${k === 2 ? "²" : "³"} ≈ ${num(root ** k, 6)}`,
      );
      return { rows, steps: steps };
    },
    { x: k === 2 ? "72" : "54" },
  );
}

// ---------- Rounding ----------

function roundingTable(d: Dec, round: (m: RoundingMode) => Dec, places = 0) {
  return {
    caption: "The same number under every rounding mode",
    headers: ["Mode", "Result"],
    rows: ROUNDING_MODES.map((m) => [MODE_LABELS[m], show(round(m), places)]),
  };
}

const roundingInput = decimalField("x", "Number to round", "2.345");

const roundingSpec: FormulaSpec = {
  title: "Rounding Calculator",
  modeLegend: "Round to",
  modes: [
    {
      id: "decimals",
      label: "Decimal places",
      inputs: [
        roundingInput,
        {
          id: "places",
          label: "Decimal places",
          min: 0,
          max: 30,
          integer: true,
          default: "2",
        },
        roundingModeSelect,
      ],
      example: { x: "2.345", places: "2" },
      compute: (n, c) => {
        const d = readDecimal(c, "x", "Number to round");
        const mode = c.rounding as RoundingMode;
        const result = roundTo(d, n.places, mode);
        return {
          rows: [
            {
              label: `Rounded to ${n.places} decimal places`,
              value: show(result, n.places),
              primary: true,
            },
            { label: "Original number", value: show(d) },
            { label: "Rounding difference", value: show(sub(result, d)) },
          ],
          steps: [
            `Keep ${n.places} digits after the decimal point and look at the rest: ${show(d)}`,
            `${MODE_LABELS[mode]} gives ${show(result, n.places)}`,
          ],
          table: roundingTable(d, (m) => roundTo(d, n.places, m), n.places),
        };
      },
    },
    {
      id: "significant",
      label: "Significant figures",
      inputs: [
        roundingInput,
        {
          id: "sig",
          label: "Significant figures",
          min: 1,
          max: 30,
          integer: true,
          default: "3",
        },
        roundingModeSelect,
      ],
      example: { x: "0.0045678", sig: "3" },
      compute: (n, c) => {
        const d = readDecimal(c, "x", "Number to round");
        const mode = c.rounding as RoundingMode;
        const { rounded, places } = roundSignificant(d, n.sig, mode);
        const pad = Math.max(places, 0);
        return {
          rows: [
            {
              label: `Rounded to ${n.sig} significant figures`,
              value: show(rounded, pad),
              primary: true,
            },
            {
              label: "Scientific notation",
              value: formatScientific(rounded, n.sig),
            },
            { label: "Original number", value: show(d) },
          ],
          steps: [
            "Significant figures start at the first non-zero digit",
            `Keep ${n.sig} of them, then apply ${MODE_LABELS[mode].toLowerCase()}: ${show(rounded, pad)}`,
          ],
          table: roundingTable(
            d,
            (m) => roundSignificant(d, n.sig, m).rounded,
            pad,
          ),
        };
      },
    },
    {
      id: "nearest",
      label: "Nearest 10, 100, 1000…",
      inputs: [
        { ...roundingInput, placeholder: "12,345.67" },
        {
          id: "unit",
          label: "Round to the nearest",
          kind: "select",
          default: "100",
          options: [
            ["0.1", "0.1 (tenth)"],
            ["0.01", "0.01 (hundredth)"],
            ["1", "1 (whole number)"],
            ["10", "10"],
            ["100", "100"],
            ["1000", "1,000"],
            ["100000", "1,00,000 (lakh)"],
            ["10000000", "1,00,00,000 (crore)"],
          ].map(([value, label]) => ({ value, label })),
        },
        roundingModeSelect,
      ],
      example: { x: "12345.67", unit: "100" },
      compute: (_n, c) => {
        const d = readDecimal(c, "x", "Number to round");
        const mode = c.rounding as RoundingMode;
        const places = -Math.round(Math.log10(Number(c.unit)));
        const result = roundTo(d, places, mode);
        const pad = Math.max(places, 0);
        return {
          rows: [
            {
              label: `Rounded to the nearest ${num(Number(c.unit), 2)}`,
              value: show(result, pad),
              primary: true,
            },
            { label: "Original number", value: show(d) },
          ],
          steps: [
            `Look at the digits below the ${num(Number(c.unit), 2)}s place in ${show(d)}`,
            `${MODE_LABELS[mode]} gives ${show(result, pad)}`,
          ],
          table: roundingTable(d, (m) => roundTo(d, places, m), pad),
        };
      },
    },
  ],
};

// ---------- Primes ----------

const primeSpec: FormulaSpec = single(
  "Prime Number Checker",
  [
    {
      id: "n",
      label: "Whole number",
      placeholder: "97",
      min: 0,
      max: MAX_SAFE,
      integer: true,
      hint: "Any whole number up to 9,007,199,254,740,991 (2^53 − 1)",
    },
  ],
  ({ n }) => {
    const r = primeReport(n);
    const N = num(n, 0);
    const verdict =
      r.kind === "prime"
        ? `Yes, ${N} is prime`
        : r.kind === "composite"
          ? `No, ${N} is composite`
          : `${N} is neither prime nor composite`;
    const rows = [
      { label: "Is it prime?", value: verdict, primary: true },
      ...(n >= 2
        ? [{ label: "Prime factorisation", value: r.factorText }]
        : []),
      ...(n >= 1
        ? [
            { label: "Number of divisors", value: num(r.divisorCount, 0) },
            {
              label: "Sum of divisors",
              value: groupIndian(String(r.divisorSum)),
            },
          ]
        : []),
      {
        label: "Previous prime",
        value:
          r.previous === null ? "None" : groupIndian(r.previous.toString()),
      },
      { label: "Next prime", value: groupIndian(r.next.toString()) },
    ];
    const steps: string[] = [];
    if (n < 2)
      steps.push(
        "By definition a prime has exactly two divisors, 1 and itself; 0 and 1 do not qualify",
      );
    else if (r.prime)
      steps.push(
        `${N} has no divisor between 2 and √${N} ≈ ${num(Math.sqrt(n), 2)}, so its only divisors are 1 and ${N}`,
      );
    else
      steps.push(
        `${N} is divisible by ${r.smallestFactor}: ${N} = ${r.smallestFactor} × ${groupIndian((BigInt(n) / r.smallestFactor!).toString())}`,
        `Prime factorisation: ${N} = ${r.factorText}`,
      );
    if (n >= 2)
      steps.push(
        `Divisor count = product of (exponent + 1) = ${r.factors.length ? r.factors.map(([, e]) => `(${e} + 1)`).join(" × ") : "1"} = ${r.divisorCount}`,
      );
    return {
      rows,
      steps,
      table: r.divisorList
        ? {
            caption: `All ${r.divisorCount} divisors of ${N}`,
            headers: ["Divisor", "Paired with"],
            rows: r.divisorList
              .slice(0, Math.ceil(r.divisorList.length / 2))
              .map((d) => [
                groupIndian(d.toString()),
                groupIndian((BigInt(n) / d).toString()),
              ]),
          }
        : undefined,
    };
  },
  { n: "97" },
);

// ---------- Factorial ----------

/** Digits in groups of three, separated by spaces, so long values wrap. */
const spaced = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, " ");

const factorialSpec: FormulaSpec = single(
  "Factorial Calculator",
  [
    {
      id: "n",
      label: "n",
      placeholder: "20",
      min: 0,
      max: MAX_FACTORIAL,
      integer: true,
      hint: `A whole number from 0 to ${MAX_FACTORIAL}`,
    },
  ],
  ({ n }) => {
    const value = factorial(n);
    const digits = value.toString();
    const dec = fromBigInt(value);
    const short = digits.length <= 30;
    const rows: FormulaResult["rows"] = [
      {
        label: `${n}!`,
        value: short ? groupIndian(digits) : formatScientific(dec, 10),
        primary: true,
      },
      { label: "Number of digits", value: num(digits.length, 0) },
      { label: "Trailing zeros", value: num(factorialTrailingZeros(n), 0) },
    ];
    if (short && digits.length > 6)
      rows.push({
        label: "Scientific notation",
        value: formatScientific(dec, 10),
      });
    const terms =
      n <= 1
        ? `${n}! = 1 by definition`
        : n <= 12
          ? `${n}! = ${Array.from({ length: n }, (_, i) => n - i).join(" × ")}`
          : `${n}! = ${n} × ${n - 1} × ${n - 2} × … × 2 × 1`;
    return {
      rows,
      steps: [
        terms,
        `Trailing zeros = ⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + … = ${factorialTrailingZeros(n)}`,
      ],
      note: short ? undefined : `Exact value of ${n}!: ${spaced(digits)}`,
    };
  },
  { n: "20" },
);

// ---------- LCM and HCF ----------

const integerListInput: InputSpec = {
  id: "numbers",
  label: "Whole numbers",
  kind: "text",
  placeholder: "12, 18, 30",
  maxLength: 2000,
  hint: `2 to ${MAX_INTEGERS} whole numbers separated by commas or spaces`,
};

function readIntegers(c: Record<string, string>) {
  try {
    return parseIntegerList(c.numbers);
  } catch (e) {
    throw new FieldError("numbers", (e as Error).message);
  }
}

const factorisationTable = (xs: bigint[]) => ({
  caption: "Prime factorisation of each number",
  headers: ["Number", "Prime factors"],
  rows: factorTable(xs),
});

const lcmSpec: FormulaSpec = single(
  "LCM Calculator",
  [integerListInput],
  (_n, c) => {
    const xs = readIntegers(c);
    const lcm = lcmOf(xs);
    const nonZero = xs.filter((x) => x !== ZERO);
    return {
      rows: [
        { label: "LCM", value: groupIndian(lcm.toString()), primary: true },
        ...(nonZero.length
          ? [{ label: "HCF (GCD)", value: groupIndian(hcfOf(xs).toString()) }]
          : []),
        {
          label: "Numbers",
          value: xs.map((x) => absBig(x).toString()).join(", "),
        },
      ],
      steps: [
        "LCM(a, b) = a × b ÷ HCF(a, b), applied one number at a time",
        ...lcmSteps(xs),
        "With prime factors: take every prime at its highest power",
      ],
      table: factorisationTable(xs),
      note: xs.some((x) => x < ZERO)
        ? "Signs are ignored: the LCM is always given as a positive number."
        : undefined,
    };
  },
  { numbers: "12, 18, 30" },
);

const hcfSpec: FormulaSpec = single(
  "HCF GCD Calculator",
  [integerListInput],
  (_n, c) => {
    const xs = readIntegers(c);
    let hcf;
    try {
      hcf = hcfOf(xs);
    } catch (e) {
      throw new FieldError("numbers", (e as Error).message);
    }
    return {
      rows: [
        {
          label: "HCF (GCD)",
          value: groupIndian(hcf.toString()),
          primary: true,
        },
        { label: "LCM", value: groupIndian(lcmOf(xs).toString()) },
        {
          label: "Co-prime?",
          value: hcf === BigInt(1) ? "Yes, the only common factor is 1" : "No",
        },
      ],
      steps: hcfSteps(xs),
      table: factorisationTable(xs),
      note: "With prime factors, the HCF takes each prime common to all numbers at its lowest power.",
    };
  },
  { numbers: "48, 180, 300" },
);

// ---------- Modulo ----------

const moduloSpec: FormulaSpec = single(
  "Modulo Calculator",
  [
    decimalField("a", "Dividend (a)", "-17"),
    decimalField("n", "Divisor (n)", "5"),
  ],
  (_n, c) => {
    const a = readDecimal(c, "a", "Dividend");
    const n = readDecimal(c, "n", "Divisor");
    if (n.m === ZERO) throw new FieldError("n", "The divisor cannot be zero");
    const r = modulo(a, n);
    const A = show(a);
    const N = show(n);
    const same =
      cmp(r.truncated.remainder, r.floored.remainder) === 0 &&
      cmp(r.floored.remainder, r.euclidean.remainder) === 0;
    const plainQ = (x: bigint) => (x < ZERO ? `−${-x}` : `${x}`);
    const q = (x: bigint) => (x < ZERO ? `(${plainQ(x)})` : plainQ(x));
    return {
      rows: [
        {
          label: `${A} mod ${N}`,
          value: show(r.floored.remainder),
          primary: true,
        },
        {
          label: "Floored remainder (Python %, Excel MOD)",
          value: show(r.floored.remainder),
        },
        {
          label: "Truncated remainder (C, Java, JavaScript %)",
          value: show(r.truncated.remainder),
        },
        {
          label: "Euclidean remainder (never negative)",
          value: show(r.euclidean.remainder),
        },
        {
          label: "Quotient (truncated)",
          value: `${r.truncated.quotient < ZERO ? "−" : ""}${groupIndian(absBig(r.truncated.quotient).toString())}`,
        },
      ],
      steps: [
        `Truncated: q = trunc(${A} ÷ ${N}) = ${plainQ(r.truncated.quotient)}, r = ${A} − ${N} × ${q(r.truncated.quotient)} = ${show(r.truncated.remainder)}`,
        `Floored: q = floor(${A} ÷ ${N}) = ${plainQ(r.floored.quotient)}, r = ${A} − ${N} × ${q(r.floored.quotient)} = ${show(r.floored.remainder)}`,
        `Euclidean: q = ${plainQ(r.euclidean.quotient)}, r = ${show(r.euclidean.remainder)} (0 ≤ r < |n|)`,
      ],
      note: same
        ? "All three conventions agree here; they only differ when a or n is negative."
        : "The conventions differ because a sign is negative. Mathematics and Python use the floored result; C, Java and JavaScript's % use the truncated one.",
    };
  },
  { a: "-17", n: "5" },
);

export const basicMathSpecs: Record<string, FormulaSpec> = {
  "fraction-calculator": fractionSpec,
  "decimal-calculator": decimalSpec,
  "average-calculator": averageSpec,
  "square-calculator": powerSpec("Square Calculator", 2),
  "square-root-calculator": rootSpec("Square Root Calculator", 2),
  "cube-calculator": powerSpec("Cube Calculator", 3),
  "cube-root-calculator": rootSpec("Cube Root Calculator", 3),
  "rounding-calculator": roundingSpec,
  "prime-number-checker": primeSpec,
  "factorial-calculator": factorialSpec,
  "lcm-calculator": lcmSpec,
  "hcf-gcd-calculator": hcfSpec,
  "modulo-calculator": moduloSpec,
};
