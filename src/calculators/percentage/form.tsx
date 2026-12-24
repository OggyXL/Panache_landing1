"use client";

import { useState } from "react";
import { z } from "zod";
import { CalculatorForm } from "@/components/calculator/calculator-form";
import { ResultPanel } from "@/components/calculator/result-panel";
import {
  oneOf,
  pickInputs,
  useShareable,
} from "@/components/calculator/use-shareable";
import { Field, Input } from "@/components/ui/field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatNumber } from "@/lib/format";
import { fieldErrors, numberField } from "@/lib/validation";
import type { CalculationResult } from "../types";
import {
  percentChange,
  percentOf,
  whatPercent,
  type PercentageMode,
} from "./logic";

const modes: Record<
  PercentageMode,
  {
    tab: string;
    a: string;
    b: string;
    question: (a: string, b: string) => string;
  }
> = {
  "percent-of": {
    tab: "X% of Y",
    a: "Percentage (%)",
    b: "Of value",
    question: (a, b) => `${a}% of ${b}`,
  },
  "what-percent": {
    tab: "X is what % of Y",
    a: "Value",
    b: "Of total",
    question: (a, b) => `${a} as a percentage of ${b}`,
  },
  change: {
    tab: "% change",
    a: "Original value",
    b: "New value",
    question: (a, b) => `Change from ${a} to ${b}`,
  },
};

const empty = { a: "", b: "" };

export default function PercentageForm() {
  const [mode, setMode] = useState<PercentageMode>("percent-of");
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const labels = modes[mode];

  function reset() {
    setValues(empty);
    setErrors({});
    setResult(null);
    setError(null);
  }

  function calculate() {
    const schema = z.object({
      a: numberField({ label: labels.a }),
      b: numberField({ label: labels.b }),
    });
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      setResult(null);
      return;
    }
    setErrors({});
    const { a, b } = parsed.data;
    try {
      const outcome =
        mode === "percent-of"
          ? percentOf(a, b)
          : mode === "what-percent"
            ? whatPercent(a, b)
            : percentChange(a, b);
      const suffix = mode === "percent-of" ? "" : "%";
      setResult({
        rows: [
          {
            label: labels.question(formatNumber(a), formatNumber(b)),
            value: `${formatNumber(outcome.value)}${suffix}`,
            primary: true,
          },
        ],
        steps: outcome.steps,
      });
      setError(null);
    } catch (e) {
      setResult(null);
      setError(e instanceof Error ? e.message : "Unable to calculate");
    }
  }

  const share = useShareable({
    capture: () => ({ mode, ...values }),
    restore: (inputs) => {
      const m = oneOf(inputs.mode, Object.keys(modes) as PercentageMode[]);
      const next = pickInputs(empty, inputs);
      if (m) setMode(m);
      if (next) setValues(next);
      return next !== null;
    },
    calculate,
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <CalculatorForm onCalculate={share.submit} onReset={reset}>
        <SegmentedControl
          name="mode"
          legend="Calculation type"
          value={mode}
          options={(Object.keys(modes) as PercentageMode[]).map((m) => ({
            value: m,
            label: modes[m].tab,
          }))}
          onChange={(m) => {
            setMode(m);
            setResult(null);
            setErrors({});
            setError(null);
          }}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {(["a", "b"] as const).map((key) => (
            <Field key={key} id={key} label={labels[key]} error={errors[key]}>
              <Input
                id={key}
                inputMode="decimal"
                autoComplete="off"
                placeholder="0"
                value={values[key]}
                error={errors[key]}
                onChange={(e) =>
                  setValues((v) => ({ ...v, [key]: e.target.value }))
                }
              />
            </Field>
          ))}
        </div>
      </CalculatorForm>
      <ResultPanel
        title="Percentage Calculator"
        result={result}
        error={error}
        inputs={share.inputs}
      />
    </div>
  );
}
