"use client";

import { useState } from "react";
import { CalculatorForm } from "@/components/calculator/calculator-form";
import { DataTable } from "@/components/calculator/data-table";
import { NumberField } from "@/components/calculator/number-field";
import { ResultPanel } from "@/components/calculator/result-panel";
import {
  flag,
  oneOf,
  readFlag,
  useShareable,
} from "@/components/calculator/use-shareable";
import { Field } from "@/components/ui/field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Textarea } from "@/components/ui/textarea";
import { num } from "../formula/format";
import type { CalculationResult, ResultRow } from "../types";
import {
  describeCorrelation,
  frequencies,
  linearRegression,
  pearson,
  percentile,
  percentileRank,
  quartiles,
  summary,
  validateData,
  type QuartileMethod,
} from "./logic";

export type StatsView =
  | "summary"
  | "mean"
  | "median"
  | "mode"
  | "standard-deviation"
  | "variance"
  | "range"
  | "quartile"
  | "percentile"
  | "correlation"
  | "regression";

interface Outcome {
  view: CalculationResult;
  table?: { caption: string; headers: string[]; rows: string[][] };
}

const titles: Record<StatsView, string> = {
  summary: "Statistics Calculator",
  mean: "Mean",
  median: "Median",
  mode: "Mode",
  "standard-deviation": "Standard Deviation",
  variance: "Variance",
  range: "Range",
  quartile: "Quartiles",
  percentile: "Percentile",
  correlation: "Correlation",
  regression: "Linear Regression",
};

const list = (xs: number[], max = 50) =>
  xs
    .slice(0, max)
    .map((x) => num(x))
    .join(", ") + (xs.length > max ? ` … (${xs.length} values)` : "");

export default function StatisticsForm({ view }: { view: StatsView }) {
  const paired = view === "correlation" || view === "regression";
  const [data, setData] = useState("");
  const [yData, setYData] = useState("");
  const [sample, setSample] = useState(true);
  const [method, setMethod] = useState<QuartileMethod>("exclusive");
  const [pMode, setPMode] = useState<"value" | "rank">("value");
  const [p, setP] = useState("");
  const [predictX, setPredictX] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  function reset() {
    setData("");
    setYData("");
    setP("");
    setPredictX("");
    setErrors({});
    setOutcome(null);
  }

  function fail(field: string, message: string) {
    setErrors({ [field]: message });
    setOutcome(null);
  }

  function describe(xs: number[]): Outcome {
    const s = summary(xs, sample);
    const kind = sample ? "Sample" : "Population";
    const sdRow: ResultRow = {
      label: `${kind} standard deviation (${sample ? "s" : "σ"})`,
      value: s.sd === undefined ? "Needs 2+ values" : num(s.sd, 6),
    };
    const varRow: ResultRow = {
      label: `${kind} variance (${sample ? "s²" : "σ²"})`,
      value: s.variance === undefined ? "Needs 2+ values" : num(s.variance, 6),
    };
    const modeText = s.modes.values.length
      ? `${list(s.modes.values, 10)} (×${s.modes.count})`
      : "No mode (all values occur once)";
    const all: Record<string, ResultRow> = {
      mean: { label: "Mean (average)", value: num(s.mean, 6) },
      median: { label: "Median", value: num(s.median, 6) },
      mode: { label: "Mode", value: modeText },
      "standard-deviation": sdRow,
      variance: varRow,
      range: { label: "Range", value: num(s.range, 6) },
    };
    const order = [
      "mean",
      "median",
      "mode",
      "standard-deviation",
      "variance",
      "range",
    ];
    const primary = view in all ? view : "mean";
    const rows: ResultRow[] = [
      { ...all[primary], primary: true },
      ...order.filter((k) => k !== primary).map((k) => all[k]),
      { label: "Count (n)", value: num(s.count) },
      { label: "Sum", value: num(s.sum, 6) },
      { label: "Minimum", value: num(s.min, 6) },
      { label: "Maximum", value: num(s.max, 6) },
    ];
    const steps: string[] = [`Sorted: ${list(s.sorted)}`];
    if (primary === "mean")
      steps.push(
        `Mean = sum ÷ n = ${num(s.sum, 6)} ÷ ${s.count} = ${num(s.mean, 6)}`,
      );
    if (primary === "median")
      steps.push(
        s.count % 2
          ? `n is odd, so the median is the middle value (position ${(s.count + 1) / 2})`
          : `n is even, so the median is the average of the two middle values (positions ${s.count / 2} and ${s.count / 2 + 1})`,
      );
    if (primary === "range")
      steps.push(
        `Range = max − min = ${num(s.max, 6)} − ${num(s.min, 6)} = ${num(s.range, 6)}`,
      );
    if (
      (primary === "standard-deviation" || primary === "variance") &&
      s.variance !== undefined
    )
      steps.push(
        `Mean = ${num(s.mean, 6)}`,
        `Sum of squared deviations Σ(x − mean)² = ${num(s.variance * (s.count - (sample ? 1 : 0)), 6)}`,
        `Variance = Σ(x − mean)² ÷ ${sample ? "(n − 1)" : "n"} = ${num(s.variance, 6)}`,
        `Standard deviation = √variance = ${num(s.sd!, 6)}`,
      );
    const table =
      primary === "mode"
        ? {
            caption: "Frequency table",
            headers: ["Value", "Frequency"],
            rows: frequencies(xs)
              .slice(0, 100)
              .map(([v, n]) => [num(v), String(n)]),
          }
        : undefined;
    return { view: { rows, steps }, table };
  }

  function calculate() {
    try {
      if (paired) {
        let xs: number[], ys: number[];
        try {
          xs = validateData(data, 2);
        } catch (e) {
          return fail("data", (e as Error).message);
        }
        try {
          ys = validateData(yData, 2);
        } catch (e) {
          return fail("y", (e as Error).message);
        }
        if (xs.length !== ys.length)
          return fail(
            "y",
            `X has ${xs.length} values but Y has ${ys.length}; they must be paired one to one`,
          );
        if (view === "correlation") {
          const r = pearson(xs, ys);
          setOutcome({
            view: {
              rows: [
                {
                  label: "Pearson correlation (r)",
                  value: num(r, 6),
                  primary: true,
                },
                { label: "Strength", value: describeCorrelation(r) },
                {
                  label: "Coefficient of determination (r²)",
                  value: num(r * r, 6),
                },
                { label: "Pairs (n)", value: String(xs.length) },
              ],
              steps: [
                "r = Σ(x − x̄)(y − ȳ) ÷ √(Σ(x − x̄)² × Σ(y − ȳ)²)",
                `r = ${num(r, 6)}`,
              ],
            },
          });
        } else {
          const reg = linearRegression(xs, ys);
          const px =
            predictX.trim() === ""
              ? undefined
              : Number(predictX.replace(/,/g, ""));
          if (px !== undefined && !Number.isFinite(px))
            return fail("predict", "Enter a valid number");
          const eq = `y = ${num(reg.slope, 6)}x ${reg.intercept < 0 ? "−" : "+"} ${num(Math.abs(reg.intercept), 6)}`;
          setOutcome({
            view: {
              rows: [
                { label: "Regression line", value: eq, primary: true },
                { label: "Slope (b)", value: num(reg.slope, 6) },
                { label: "Intercept (a)", value: num(reg.intercept, 6) },
                { label: "r²", value: num(reg.r2, 6) },
                ...(reg.r !== undefined
                  ? [{ label: "Correlation (r)", value: num(reg.r, 6) }]
                  : []),
                ...(reg.standardError !== undefined
                  ? [
                      {
                        label: "Standard error of estimate",
                        value: num(reg.standardError, 6),
                      },
                    ]
                  : []),
                ...(px !== undefined
                  ? [
                      {
                        label: `Predicted y at x = ${num(px)}`,
                        value: num(reg.predict(px), 6),
                      },
                    ]
                  : []),
              ],
              steps: ["b = Σ(x − x̄)(y − ȳ) ÷ Σ(x − x̄)²", "a = ȳ − b × x̄", eq],
            },
            table: {
              caption: "Fitted values and residuals",
              headers: ["x", "y", "Predicted y", "Residual"],
              rows: xs
                .slice(0, 200)
                .map((x, i) => [
                  num(x),
                  num(ys[i]),
                  num(reg.predict(x)),
                  num(ys[i] - reg.predict(x)),
                ]),
            },
          });
        }
        setErrors({});
        return;
      }

      let xs: number[];
      try {
        xs = validateData(data);
      } catch (e) {
        return fail("data", (e as Error).message);
      }

      if (view === "quartile") {
        const q = quartiles(xs, method);
        setOutcome({
          view: {
            rows: [
              {
                label: "Q1 (25th percentile)",
                value: num(q.q1, 6),
                primary: true,
              },
              { label: "Q2 (median)", value: num(q.q2, 6) },
              { label: "Q3 (75th percentile)", value: num(q.q3, 6) },
              { label: "Interquartile range (IQR)", value: num(q.iqr, 6) },
              {
                label: "Outlier fences",
                value: `${num(q.lowerFence, 6)} to ${num(q.upperFence, 6)}`,
              },
              {
                label: "Outliers",
                value: q.outliers.length ? list(q.outliers, 20) : "None",
              },
            ],
            steps: [
              `Sorted: ${list([...xs].sort((a, b) => a - b))}`,
              method === "exclusive"
                ? "Q1 and Q3 are the medians of the lower and upper halves (median excluded when n is odd)"
                : "Q1 and Q3 by linear interpolation at positions (n − 1) × 0.25 and (n − 1) × 0.75",
              "IQR = Q3 − Q1; outliers lie beyond 1.5 × IQR from the quartiles",
            ],
          },
        });
      } else if (view === "percentile") {
        const value = Number(p.replace(/,/g, ""));
        if (p.trim() === "" || !Number.isFinite(value))
          return fail(
            "p",
            pMode === "value"
              ? "Enter a percentile between 0 and 100"
              : "Enter a value",
          );
        if (pMode === "value") {
          if (value < 0 || value > 100)
            return fail("p", "Percentile must be between 0 and 100");
          const v = percentile(xs, value);
          setOutcome({
            view: {
              rows: [
                {
                  label: `${num(value)}th percentile`,
                  value: num(v, 6),
                  primary: true,
                },
                { label: "Count (n)", value: String(xs.length) },
              ],
              steps: [
                `Position = (n − 1) × p ÷ 100 = ${num(((xs.length - 1) * value) / 100, 4)} (counting from 0)`,
                "Interpolate between the neighbouring sorted values",
                `Result = ${num(v, 6)}`,
              ],
            },
          });
        } else {
          const rank = percentileRank(xs, value);
          setOutcome({
            view: {
              rows: [
                {
                  label: `Percentile rank of ${num(value)}`,
                  value: `${num(rank, 2)}%`,
                  primary: true,
                },
              ],
              steps: [
                "Rank = (values below + ½ × values equal) ÷ n × 100",
                `= ${num(rank, 4)}%`,
              ],
            },
          });
        }
      } else {
        setOutcome(describe(xs));
      }
      setErrors({});
    } catch (e) {
      fail("data", (e as Error).message);
    }
  }

  const r = outcome;
  const share = useShareable({
    capture: () => ({
      data,
      y: yData,
      sample: flag(sample),
      method,
      pMode,
      p,
      x: predictX,
    }),
    restore: (inputs) => {
      if (inputs.data === undefined) return false;
      setData(inputs.data);
      if (inputs.y !== undefined) setYData(inputs.y);
      if (inputs.p !== undefined) setP(inputs.p);
      if (inputs.x !== undefined) setPredictX(inputs.x);
      const s = readFlag(inputs.sample);
      if (s !== undefined) setSample(s);
      const m = oneOf(inputs.method, ["inclusive", "exclusive"] as const);
      if (m) setMethod(m);
      const pm = oneOf(inputs.pMode, ["value", "rank"] as const);
      if (pm) setPMode(pm);
      return true;
    },
    calculate,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <CalculatorForm onCalculate={share.submit} onReset={reset}>
          <Field
            id="data"
            label={paired ? "X values" : "Data set"}
            error={errors.data}
            hint="Separate numbers with commas, spaces or new lines."
          >
            <Textarea
              id="data"
              error={errors.data}
              hint="Separate numbers with commas, spaces or new lines."
              placeholder="e.g. 12, 15, 18, 22, 22, 30"
              value={data}
              onChange={(e) => setData(e.target.value)}
            />
          </Field>
          {paired && (
            <Field
              id="y"
              label="Y values"
              error={errors.y}
              hint="Same number of values as X, in the same order."
            >
              <Textarea
                id="y"
                error={errors.y}
                hint="Same number of values as X, in the same order."
                placeholder="e.g. 3, 5, 7, 9"
                value={yData}
                onChange={(e) => setYData(e.target.value)}
              />
            </Field>
          )}
          {!paired && view !== "quartile" && view !== "percentile" && (
            <SegmentedControl
              name="kind"
              legend="Data is a"
              value={sample ? "sample" : "population"}
              options={[
                { value: "sample", label: "Sample (n − 1)" },
                { value: "population", label: "Population (n)" },
              ]}
              onChange={(v) => setSample(v === "sample")}
            />
          )}
          {view === "quartile" && (
            <SegmentedControl
              name="method"
              legend="Method"
              value={method}
              options={[
                { value: "exclusive", label: "Median of halves" },
                { value: "inclusive", label: "Interpolated (Excel)" },
              ]}
              onChange={setMethod}
            />
          )}
          {view === "percentile" && (
            <>
              <SegmentedControl
                name="pmode"
                legend="Find"
                value={pMode}
                options={[
                  { value: "value", label: "Value at a percentile" },
                  { value: "rank", label: "Percentile of a value" },
                ]}
                onChange={(v) => {
                  setPMode(v);
                  setOutcome(null);
                }}
              />
              <NumberField
                id="p"
                label={pMode === "value" ? "Percentile (0–100)" : "Value"}
                suffix={pMode === "value" ? "th" : undefined}
                placeholder={pMode === "value" ? "90" : "0"}
                value={p}
                error={errors.p}
                onChange={(e) => setP(e.target.value)}
              />
            </>
          )}
          {view === "regression" && (
            <NumberField
              id="predict"
              label="Predict y for x (optional)"
              value={predictX}
              error={errors.predict}
              onChange={(e) => setPredictX(e.target.value)}
            />
          )}
        </CalculatorForm>
        <ResultPanel
          title={titles[view]}
          result={r?.view ?? null}
          inputs={share.inputs}
        />
      </div>
      {r?.table && (
        <DataTable
          caption={r.table.caption}
          headers={r.table.headers}
          rows={r.table.rows}
        />
      )}
    </div>
  );
}
