import { formatINR } from "@/lib/money";
import { num } from "../formula/format";
import type {
  FormulaResult,
  FormulaSpec,
  NumberInput,
  TextInput,
} from "../formula/types";
import { ensure, FieldError, single } from "../formula/types";
import {
  expandFraction,
  formatDec,
  formatFraction,
  formatMixed,
  fractionToFixed,
  parseDecimal,
  parseFraction,
  shift,
} from "../basic-math/logic";
import {
  applyPercent,
  discountPercent,
  fractionToPercent,
  isProper,
  MAX_PARTS,
  originalBefore,
  originalPrice,
  parsePercentList,
  parseRatio,
  percentChange,
  percentDifference,
  percentToFraction,
  salePrice,
  scaleToPart,
  shareInRatio,
  simplifyRatio,
  solveProportion,
  successiveChanges,
  toNumber,
  type ProportionTerm,
} from "./logic";

// ---------- Shared helpers ----------

const value = (
  id: string,
  label: string,
  placeholder: string,
  extra: Partial<NumberInput> = {},
): NumberInput => ({ id, label, placeholder, ...extra });

const percentInput = (
  id: string,
  label: string,
  placeholder: string,
  extra: Partial<NumberInput> = {},
): NumberInput => ({ id, label, placeholder, suffix: "%", ...extra });

const pct = (x: number) => `${num(x, 4)}%`;
const v = (x: number) => num(x, 6);

/** Wrap logic errors as field errors so they show under the right input. */
function onField<T>(field: string, fn: () => T): T {
  try {
    return fn();
  } catch (e) {
    throw new FieldError(field, (e as Error).message);
  }
}

const direction = (change: number) =>
  change > 0 ? "increase" : change < 0 ? "decrease" : "no change";

// ---------- Increase / decrease ----------

function increaseOrDecrease(kind: "increase" | "decrease"): FormulaSpec {
  const up = kind === "increase";
  const sign = up ? 1 : -1;
  const word = up ? "increase" : "decrease";
  const op = up ? "+" : "−";
  const pctMax: Partial<NumberInput> = up ? { min: 0 } : { min: 0, max: 100 };
  return {
    title: `Percentage ${up ? "Increase" : "Decrease"} Calculator`,
    modeLegend: "What do you want to find?",
    modes: [
      {
        id: "percent",
        label: `% ${word}`,
        inputs: [
          value("from", "Original value", up ? "250" : "1200"),
          value("to", "New value", up ? "300" : "900"),
        ],
        example: up ? { from: "250", to: "300" } : { from: "1200", to: "900" },
        compute: ({ from, to }) => {
          const change = onField("from", () => percentChange(from, to));
          const p = change * sign;
          const wrongWay = p < 0;
          return {
            rows: [
              {
                label: `Percentage ${word}`,
                value: pct(p),
                primary: true,
              },
              {
                label: `Amount of ${word}`,
                value: v((to - from) * sign),
              },
              {
                label: "Multiplier (new ÷ original)",
                value: from === 0 ? "—" : num(to / from, 6),
              },
            ],
            steps: [
              `Difference = ${up ? `${v(to)} − ${v(from)}` : `${v(from)} − ${v(to)}`} = ${v((to - from) * sign)}`,
              `Divide by the original: ${v((to - from) * sign)} ÷ ${v(Math.abs(from))} = ${num(p / 100, 8)}`,
              `Multiply by 100: ${pct(p)}`,
            ],
            note: wrongWay
              ? `The new value is ${up ? "smaller" : "larger"} than the original, so this is actually a ${pct(Math.abs(p))} ${up ? "decrease" : "increase"}.`
              : undefined,
          };
        },
      },
      {
        id: "new",
        label: "New value",
        inputs: [
          value("from", "Original value", up ? "250" : "1200"),
          percentInput("p", `Percentage ${word}`, up ? "20" : "25", pctMax),
        ],
        example: up ? { from: "250", p: "20" } : { from: "1200", p: "25" },
        compute: ({ from, p }) => {
          const to = applyPercent(from, sign * p);
          return {
            rows: [
              { label: "New value", value: v(to), primary: true },
              { label: `Amount of ${word}`, value: v(Math.abs(to - from)) },
              { label: "Multiplier", value: num(1 + (sign * p) / 100, 6) },
            ],
            steps: [
              `${up ? "Increase" : "Decrease"} = ${v(from)} × ${num(p, 6)} ÷ 100 = ${v(Math.abs(to - from))}`,
              `New value = ${v(from)} ${op} ${v(Math.abs(to - from))} = ${v(to)}`,
              `Shortcut: ${v(from)} × ${num(1 + (sign * p) / 100, 6)} = ${v(to)}`,
            ],
          };
        },
      },
      {
        id: "original",
        label: "Original value",
        inputs: [
          value("to", `Value after the ${word}`, up ? "300" : "900"),
          percentInput("p", `Percentage ${word}`, up ? "20" : "25", {
            ...pctMax,
            ...(up ? {} : { max: 99.9999 }),
          }),
        ],
        example: up ? { to: "300", p: "20" } : { to: "900", p: "25" },
        compute: ({ to, p }) => {
          const from = onField("p", () => originalBefore(to, sign * p));
          const m = 1 + (sign * p) / 100;
          return {
            rows: [
              { label: "Original value", value: v(from), primary: true },
              { label: `Amount of ${word}`, value: v(Math.abs(to - from)) },
            ],
            steps: [
              `After a ${num(p, 6)}% ${word} the value is ${num(m * 100, 6)}% of the original`,
              `Original = ${v(to)} ÷ ${num(m, 6)} = ${v(from)}`,
            ],
            note: `A common mistake is to ${up ? "subtract" : "add"} ${num(p, 6)}% of the new value; that gives ${v(to * (1 - (sign * p) / 100))}, which is wrong.`,
          };
        },
      },
    ],
  };
}

// ---------- Percentage change ----------

const changeSpec: FormulaSpec = {
  title: "Percentage Change Calculator",
  modeLegend: "Calculate",
  modes: [
    {
      id: "change",
      label: "Change between two values",
      inputs: [
        value("from", "Old value", "80"),
        value("to", "New value", "100"),
      ],
      example: { from: "80", to: "100" },
      compute: ({ from, to }) => {
        const change = onField("from", () => percentChange(from, to));
        return {
          rows: [
            {
              label: "Percentage change",
              value: `${change > 0 ? "+" : ""}${pct(change)}`,
              primary: true,
            },
            { label: "Direction", value: direction(change) },
            { label: "Absolute change", value: v(to - from) },
            {
              label: "Reverse change (new back to old)",
              value: to === 0 ? "Undefined" : pct(percentChange(to, from)),
            },
          ],
          steps: [
            `Change = new − old = ${v(to)} − ${v(from)} = ${v(to - from)}`,
            `% change = change ÷ |old| × 100 = ${v(to - from)} ÷ ${v(Math.abs(from))} × 100 = ${pct(change)}`,
          ],
          note: "Going back is not the same percentage: a 25% rise is undone by a 20% fall.",
        };
      },
    },
    {
      id: "successive",
      label: "Several changes in a row",
      inputs: [
        {
          id: "list",
          label: "Percentage changes, in order",
          kind: "text",
          placeholder: "+10, -10",
          maxLength: 500,
          hint: "Use minus for decreases, e.g. 20, -5, 3.5",
        },
        value("start", "Starting value (optional)", "1000", { optional: true }),
      ],
      example: { list: "+10, -10", start: "1000" },
      compute: (n, c) => {
        const r = onField("list", () =>
          successiveChanges(parsePercentList(c.list)),
        );
        const rows: FormulaResult["rows"] = [
          {
            label: "Overall change",
            value: `${r.net > 0 ? "+" : ""}${pct(r.net)}`,
            primary: true,
          },
          { label: "Overall multiplier", value: num(r.multiplier, 8) },
          {
            label: "Simple sum of the changes (not correct)",
            value: pct(r.simpleSum),
          },
        ];
        if (n.start !== undefined)
          rows.push({ label: "Final value", value: v(n.start * r.multiplier) });
        const pcts = parsePercentList(c.list);
        return {
          rows,
          steps: [
            `Multiply the factors: ${pcts.map((p) => num(1 + p / 100, 6)).join(" × ")} = ${num(r.multiplier, 8)}`,
            `Overall change = (${num(r.multiplier, 8)} − 1) × 100 = ${pct(r.net)}`,
          ],
        };
      },
    },
  ],
};

// ---------- Percentage difference ----------

const differenceSpec: FormulaSpec = single(
  "Percentage Difference Calculator",
  [value("a", "Value A", "120"), value("b", "Value B", "150")],
  ({ a, b }) => {
    const r = onField("b", () => percentDifference(a, b));
    const rows: FormulaResult["rows"] = [
      { label: "Percentage difference", value: pct(r.percent), primary: true },
      { label: "Absolute difference", value: v(r.difference) },
      { label: "Average of A and B", value: v(r.mean) },
    ];
    if (a !== 0)
      rows.push({
        label: "% change from A to B",
        value: pct(percentChange(a, b)),
      });
    if (b !== 0)
      rows.push({
        label: "% change from B to A",
        value: pct(percentChange(b, a)),
      });
    return {
      rows,
      steps: [
        `|A − B| = |${v(a)} − ${v(b)}| = ${v(r.difference)}`,
        `Average = (${v(a)} + ${v(b)}) ÷ 2 = ${v(r.mean)}`,
        `% difference = ${v(r.difference)} ÷ ${v(Math.abs(r.mean))} × 100 = ${pct(r.percent)}`,
      ],
      note: "Percentage difference compares two values with no 'before' and 'after', so it is the same either way round. Use percentage change when one value is the starting point.",
    };
  },
  { a: "120", b: "150" },
);

// ---------- Ratios ----------

const ratioField = (placeholder: string): TextInput => ({
  id: "ratio",
  label: "Ratio",
  kind: "text",
  placeholder,
  maxLength: 200,
  code: true,
  hint: `2 to ${MAX_PARTS} positive parts separated by colons, e.g. 2:3 or 1.5:2:4`,
});

const readRatio = (c: Record<string, string>) =>
  onField("ratio", () => parseRatio(c.ratio));

const joinRatio = (xs: (bigint | number | string)[]) =>
  xs.map((x) => (typeof x === "number" ? v(x) : String(x))).join(" : ");

const simplifierSpec: FormulaSpec = single(
  "Ratio Simplifier",
  [ratioField("12:18")],
  (_n, c) => {
    const parts = readRatio(c);
    const r = simplifyRatio(parts);
    const original = joinRatio(
      parts.map((p) => formatDec(p, { group: false })),
    );
    const simplest = joinRatio(r.simplified);
    const first = Number(r.simplified[0]);
    const rows: FormulaResult["rows"] = [
      { label: "Simplified ratio", value: simplest, primary: true },
      {
        label: "Unit ratio (1 : n)",
        value: joinRatio([
          1,
          ...r.simplified.slice(1).map((x) => Number(x) / first),
        ]),
      },
    ];
    if (parts.length === 2)
      rows.push(
        {
          label: "As a fraction",
          value: `${r.simplified[0]}/${r.simplified[1]}`,
        },
        {
          label: "As a decimal (A ÷ B)",
          value: num(Number(r.simplified[0]) / Number(r.simplified[1]), 6),
        },
      );
    const steps = [`Ratio: ${original}`];
    if (r.scale > 0)
      steps.push(
        `Multiply every part by ${num(10 ** r.scale, 0)} to remove decimals: ${joinRatio(r.scaled)}`,
      );
    steps.push(
      `HCF of the parts = ${r.gcd}`,
      `Divide every part by ${r.gcd}: ${simplest}`,
    );
    return { rows, steps };
  },
  { ratio: "12:18" },
);

const ratioSpec: FormulaSpec = {
  title: "Ratio Calculator",
  modeLegend: "What do you want to do?",
  modes: [
    {
      id: "share",
      label: "Share an amount",
      inputs: [
        value("amount", "Amount to share", "50000", { min: 0 }),
        ratioField("2:3:5"),
      ],
      example: { amount: "50000", ratio: "2:3:5" },
      compute: (n, c) => {
        const parts = readRatio(c).map(toNumber);
        const r = shareInRatio(n.amount, parts);
        return {
          rows: [
            { label: "Shares", value: joinRatio(r.shares), primary: true },
            { label: "Total parts", value: v(r.total) },
            { label: "Value of one part", value: v(n.amount / r.total) },
          ],
          steps: [
            `Total parts = ${parts.map(v).join(" + ")} = ${v(r.total)}`,
            `One part = ${v(n.amount)} ÷ ${v(r.total)} = ${v(n.amount / r.total)}`,
            "Each share = its number of parts × the value of one part",
          ],
          table: {
            caption: "Share of each part",
            headers: ["Part", "Ratio", "Share", "Percent of total"],
            rows: parts.map((p, i) => [
              `Part ${i + 1}`,
              v(p),
              v(r.shares[i]),
              pct((p / r.total) * 100),
            ]),
          },
        };
      },
    },
    {
      id: "scale-part",
      label: "Scale to a known part",
      inputs: [
        ratioField("2:3:5"),
        {
          id: "index",
          label: "Which part do you know?",
          min: 1,
          max: MAX_PARTS,
          integer: true,
          default: "1",
          hint: "1 for the first part, 2 for the second and so on",
        },
        value("known", "Its actual value", "8"),
      ],
      example: { ratio: "2:3:5", index: "1", known: "8" },
      compute: (n, c) => {
        const parts = readRatio(c).map(toNumber);
        ensure(
          n.index <= parts.length,
          "index",
          `The ratio has only ${parts.length} parts`,
        );
        const r = scaleToPart(parts, n.index - 1, n.known);
        return {
          rows: [
            {
              label: "Scaled ratio",
              value: joinRatio(r.scaled),
              primary: true,
            },
            { label: "Scale factor", value: num(r.factor, 8) },
            { label: "Total", value: v(r.scaled.reduce((a, b) => a + b, 0)) },
          ],
          steps: [
            `Scale factor = ${v(n.known)} ÷ ${v(parts[n.index - 1])} = ${num(r.factor, 8)}`,
            `Multiply every part by ${num(r.factor, 8)}: ${joinRatio(r.scaled)}`,
          ],
        };
      },
    },
    {
      id: "scale-factor",
      label: "Multiply by a factor",
      inputs: [
        ratioField("3:4"),
        value("factor", "Scale factor", "2.5", { min: 0, exclusiveMin: true }),
      ],
      example: { ratio: "3:4", factor: "2.5" },
      compute: (n, c) => {
        const parts = readRatio(c).map(toNumber);
        const scaled = parts.map((p) => p * n.factor);
        return {
          rows: [
            { label: "Scaled ratio", value: joinRatio(scaled), primary: true },
            {
              label: "Simplest form (unchanged)",
              value: joinRatio(simplifyRatio(readRatio(c)).simplified),
            },
          ],
          steps: [
            `Multiply each part by ${v(n.factor)}: ${parts.map((p) => `${v(p)} × ${v(n.factor)}`).join(", ")}`,
            "Scaling every part by the same factor keeps the ratio equivalent",
          ],
        };
      },
    },
  ],
};

// ---------- Proportion ----------

const optionalTerm = (
  id: ProportionTerm,
  label: string,
  placeholder: string,
): NumberInput => ({
  id,
  label,
  placeholder,
  optional: true,
});

const proportionSpec: FormulaSpec = single(
  "Proportion Calculator",
  [
    optionalTerm("a", "a", "3"),
    optionalTerm("b", "b", "4"),
    optionalTerm("c", "c", "6"),
    optionalTerm("d", "d", "Leave empty to solve"),
  ],
  (n) => {
    const terms = { a: n.a, b: n.b, c: n.c, d: n.d };
    const blank =
      (["a", "b", "c", "d"] as const).find((k) => terms[k] === undefined) ??
      "d";
    const { missing, value: x } = onField(blank, () => solveProportion(terms));
    const full = { ...terms, [missing]: x } as Record<ProportionTerm, number>;
    const show = (k: ProportionTerm) => (k === missing ? missing : v(full[k]));
    const cross =
      missing === "a" || missing === "d"
        ? `${show("a")} × ${show("d")} = ${show("b")} × ${show("c")}`
        : `${show("b")} × ${show("c")} = ${show("a")} × ${show("d")}`;
    const [num1, num2, den] =
      missing === "a"
        ? [full.b, full.c, full.d]
        : missing === "b"
          ? [full.a, full.d, full.c]
          : missing === "c"
            ? [full.a, full.d, full.b]
            : [full.b, full.c, full.a];
    return {
      rows: [
        { label: missing, value: v(x), primary: true },
        {
          label: "Proportion",
          value: `${v(full.a)}/${v(full.b)} = ${v(full.c)}/${v(full.d)}`,
        },
        { label: "Ratio value", value: num(full.a / full.b, 8) },
      ],
      steps: [
        `${show("a")}/${show("b")} = ${show("c")}/${show("d")}`,
        `Cross-multiply: ${cross}`,
        `${missing} = ${v(num1)} × ${v(num2)} ÷ ${v(den)} = ${v(x)}`,
      ],
    };
  },
  { a: "3", b: "4", c: "6" },
);

// ---------- Fraction ⇄ percentage ----------

const fractionToPercentSpec: FormulaSpec = {
  title: "Fraction to Percentage Calculator",
  modeLegend: "Convert",
  modes: [
    {
      id: "to-percent",
      label: "Fraction → percentage",
      inputs: [
        {
          id: "fraction",
          label: "Fraction",
          kind: "text",
          placeholder: "3/8",
          maxLength: 60,
          code: true,
          hint: "A fraction (3/8), mixed number (1 1/4) or decimal",
        },
      ],
      example: { fraction: "3/8" },
      compute: (_n, c) => {
        const f = onField("fraction", () => parseFraction(c.fraction));
        if (!f)
          throw new FieldError(
            "fraction",
            "Enter a fraction such as 3/8, 1 1/4 or 0.375",
          );
        const p = fractionToPercent(f);
        const exp = expandFraction(p, 40);
        const dec = expandFraction(f, 40);
        return {
          rows: [
            {
              label: "Percentage",
              value: `${fractionToFixed(p, 4)}%`,
              primary: true,
            },
            { label: "Exact percentage", value: `${exp.text}%` },
            { label: "Decimal", value: dec.text },
            { label: "Simplified fraction", value: formatFraction(f) },
          ],
          steps: [
            `${formatFraction(f)} = ${f.n} ÷ ${f.d} = ${dec.text}`,
            `× 100 = ${exp.text}%`,
          ],
          note:
            exp.kind === "recurring"
              ? "Digits in brackets repeat forever, e.g. 33.(3)% = 33.333…%."
              : undefined,
        };
      },
    },
    {
      id: "to-fraction",
      label: "Percentage → fraction",
      inputs: [
        {
          id: "percent",
          label: "Percentage",
          kind: "text",
          placeholder: "12.5",
          maxLength: 40,
          code: true,
          hint: "Without the % sign, e.g. 12.5",
        },
      ],
      example: { percent: "12.5" },
      compute: (_n, c) => {
        const p = parseDecimal(c.percent.replace(/%$/, ""));
        if (!p)
          throw new FieldError("percent", "Enter a percentage such as 12.5");
        const f = percentToFraction(p);
        return {
          rows: [
            { label: "Fraction", value: formatFraction(f), primary: true },
            ...(isProper(f)
              ? []
              : [{ label: "Mixed number", value: formatMixed(f) }]),
            { label: "Decimal", value: formatDec(shift(p, -2)) },
          ],
          steps: [
            `${formatDec(p)}% = ${formatDec(p, { group: false })}/100`,
            `Simplify: ${formatFraction(f)}`,
          ],
        };
      },
    },
  ],
};

// ---------- Percentage ⇄ decimal ----------

const percentDecimalField = (
  id: string,
  label: string,
  placeholder: string,
): TextInput => ({
  id,
  label,
  kind: "text",
  placeholder,
  maxLength: 60,
  code: true,
});

const percentToDecimalSpec: FormulaSpec = {
  title: "Percentage to Decimal Calculator",
  modeLegend: "Convert",
  modes: [
    {
      id: "to-decimal",
      label: "Percentage → decimal",
      inputs: [percentDecimalField("percent", "Percentage", "7.5")],
      example: { percent: "7.5" },
      compute: (_n, c) => {
        const p = parseDecimal(c.percent.replace(/%$/, ""));
        if (!p)
          throw new FieldError("percent", "Enter a percentage such as 7.5");
        const d = shift(p, -2);
        return {
          rows: [
            { label: "Decimal", value: formatDec(d), primary: true },
            { label: "Fraction", value: formatFraction(percentToFraction(p)) },
          ],
          steps: [
            `Divide by 100: ${formatDec(p)} ÷ 100 = ${formatDec(d)}`,
            "Shortcut: move the decimal point two places to the left",
          ],
        };
      },
    },
    {
      id: "to-percent",
      label: "Decimal → percentage",
      inputs: [percentDecimalField("decimal", "Decimal", "0.075")],
      example: { decimal: "0.075" },
      compute: (_n, c) => {
        const d = parseDecimal(c.decimal);
        if (!d)
          throw new FieldError("decimal", "Enter a decimal such as 0.075");
        const p = shift(d, 2);
        return {
          rows: [
            { label: "Percentage", value: `${formatDec(p)}%`, primary: true },
            { label: "Fraction", value: formatFraction(percentToFraction(p)) },
          ],
          steps: [
            `Multiply by 100: ${formatDec(d)} × 100 = ${formatDec(p)}%`,
            "Shortcut: move the decimal point two places to the right",
          ],
        };
      },
    },
  ],
};

// ---------- Discount percentage ----------

const price = (
  id: string,
  label: string,
  placeholder: string,
): NumberInput => ({
  id,
  label,
  placeholder,
  prefix: "₹",
  min: 0,
});
const inr = (x: number) => formatINR(x, 2);

const discountSpec: FormulaSpec = {
  title: "Discount Percentage Calculator",
  modeLegend: "What do you want to find?",
  modes: [
    {
      id: "percent",
      label: "Discount %",
      inputs: [
        price("original", "Original price (MRP)", "2499"),
        price("sale", "Sale price", "1749"),
      ],
      example: { original: "2499", sale: "1749" },
      compute: ({ original, sale }) => {
        const r = onField("original", () => discountPercent(original, sale));
        return {
          rows: [
            {
              label: r.percent >= 0 ? "Discount" : "Price increase",
              value: pct(Math.abs(r.percent)),
              primary: true,
            },
            {
              label: r.saving >= 0 ? "You save" : "Extra paid",
              value: inr(Math.abs(r.saving)),
            },
          ],
          steps: [
            `Saving = ${inr(original)} − ${inr(sale)} = ${inr(r.saving)}`,
            `Discount % = ${inr(r.saving)} ÷ ${inr(original)} × 100 = ${pct(r.percent)}`,
          ],
          note:
            r.percent < 0
              ? "The sale price is higher than the original price, so there is no discount."
              : undefined,
        };
      },
    },
    {
      id: "sale",
      label: "Sale price",
      inputs: [
        price("original", "Original price (MRP)", "2499"),
        percentInput("p", "Discount", "30", { min: 0, max: 100 }),
      ],
      example: { original: "2499", p: "30" },
      compute: ({ original, p }) => {
        const r = salePrice(original, p);
        return {
          rows: [
            { label: "Sale price", value: inr(r.sale), primary: true },
            { label: "You save", value: inr(r.saving) },
          ],
          steps: [
            `Saving = ${inr(original)} × ${num(p, 4)} ÷ 100 = ${inr(r.saving)}`,
            `Sale price = ${inr(original)} − ${inr(r.saving)} = ${inr(r.sale)}`,
          ],
        };
      },
    },
    {
      id: "original",
      label: "Original price",
      inputs: [
        price("sale", "Sale price", "1749"),
        percentInput("p", "Discount", "30", { min: 0, max: 99.99 }),
      ],
      example: { sale: "1749", p: "30" },
      compute: ({ sale, p }) => {
        const r = onField("p", () => originalPrice(sale, p));
        return {
          rows: [
            { label: "Original price", value: inr(r.original), primary: true },
            { label: "You save", value: inr(r.saving) },
          ],
          steps: [
            `The sale price is ${num(100 - p, 4)}% of the original`,
            `Original = ${inr(sale)} ÷ ${num(1 - p / 100, 6)} = ${inr(r.original)}`,
          ],
        };
      },
    },
    {
      id: "stacked",
      label: "Stacked discounts",
      inputs: [
        price("original", "Original price (MRP)", "5000"),
        {
          id: "list",
          label: "Discounts, in order",
          kind: "text",
          placeholder: "50, 10",
          maxLength: 200,
          hint: "e.g. “flat 50% + extra 10%” is 50, 10",
        },
      ],
      example: { original: "5000", list: "50, 10" },
      compute: (n, c) => {
        const list = onField("list", () => parsePercentList(c.list));
        ensure(
          list.every((p) => p >= 0 && p <= 100),
          "list",
          "Each discount must be between 0 and 100",
        );
        const r = onField("list", () => successiveChanges(list.map((p) => -p)));
        const final = n.original * r.multiplier;
        let running = n.original;
        const steps = list.map((p, i) => {
          const before = running;
          running = running * (1 - p / 100);
          return `Discount ${i + 1}: ${inr(before)} − ${num(p, 4)}% = ${inr(running)}`;
        });
        return {
          rows: [
            { label: "Effective discount", value: pct(-r.net), primary: true },
            { label: "Final price", value: inr(final) },
            { label: "You save", value: inr(n.original - final) },
            {
              label: "Sum of the discounts (not the real discount)",
              value: pct(-r.simpleSum),
            },
          ],
          steps,
          note: "Each discount applies to the already reduced price, so 50% + 10% is a 55% discount, not 60%.",
        };
      },
    },
  ],
};

export const percentagesSpecs: Record<string, FormulaSpec> = {
  "percentage-increase-calculator": increaseOrDecrease("increase"),
  "percentage-decrease-calculator": increaseOrDecrease("decrease"),
  "percentage-difference-calculator": differenceSpec,
  "percentage-change-calculator": changeSpec,
  "ratio-simplifier": simplifierSpec,
  "ratio-calculator": ratioSpec,
  "proportion-calculator": proportionSpec,
  "fraction-to-percentage-calculator": fractionToPercentSpec,
  "percentage-to-decimal-calculator": percentToDecimalSpec,
  "discount-percentage-calculator": discountSpec,
};
