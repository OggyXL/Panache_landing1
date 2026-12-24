"use client";

import { useState } from "react";
import { z } from "zod";
import { CalculatorForm } from "@/components/calculator/calculator-form";
import { ResultPanel } from "@/components/calculator/result-panel";
import {
  flag,
  pickInputs,
  readFlag,
  useShareable,
} from "@/components/calculator/use-shareable";
import { Field, Input } from "@/components/ui/field";
import {
  formatLongDate,
  parseISODate,
  toISODate,
  todayCalendarDate,
} from "@/lib/calendar";
import { formatNumber } from "@/lib/format";
import { dateField, fieldErrors } from "@/lib/validation";
import type { CalculationResult } from "../types";
import { dateDifference } from "./logic";

const realDate = (label: string) =>
  dateField(label).refine((v) => parseISODate(v) !== null, "Enter a real date");

const schema = z.object({
  start: realDate("Start date"),
  end: realDate("End date"),
});

const plural = (n: number, unit: string) =>
  `${formatNumber(n)} ${unit}${n === 1 ? "" : "s"}`;

export default function DateDifferenceForm() {
  const [values, setValues] = useState({ start: "", end: "" });
  const [includeEnd, setIncludeEnd] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<CalculationResult | null>(null);

  function reset() {
    setValues({ start: "", end: "" });
    setIncludeEnd(false);
    setErrors({});
    setResult(null);
  }

  function calculate() {
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      setResult(null);
      return;
    }
    setErrors({});
    const r = dateDifference(
      parseISODate(parsed.data.start)!,
      parseISODate(parsed.data.end)!,
      {
        includeEndDate: includeEnd,
      },
    );

    setResult({
      rows: [
        {
          label: `${formatLongDate(r.start)} to ${formatLongDate(r.end)}${r.includeEndDate ? " (end date included)" : ""}`,
          value: `${plural(r.years, "year")}, ${plural(r.months, "month")}, ${plural(r.days, "day")}`,
          primary: true,
        },
        { label: "Total days", value: formatNumber(r.totalDays) },
        {
          label: "Weeks",
          value: `${plural(r.weeks, "week")}, ${plural(r.remainderDays, "day")}`,
        },
        { label: "Total months", value: formatNumber(r.totalMonths) },
        { label: "Weekdays (Mon–Fri)", value: formatNumber(r.weekdays) },
        { label: "Weekend days", value: formatNumber(r.weekendDays) },
        { label: "Total hours", value: formatNumber(r.totalHours) },
        { label: "Total minutes", value: formatNumber(r.totalMinutes) },
      ],
      steps: [
        ...(r.reversed
          ? [
              "The end date was before the start date, so the dates were swapped.",
            ]
          : []),
        `Whole calendar months: ${r.totalMonths} = ${plural(r.years, "year")} ${plural(r.months, "month")}`,
        `Remaining days after the last whole month: ${plural(r.days, "day")}`,
        `Total days counted${r.includeEndDate ? " (including the end date)" : ""}: ${formatNumber(r.totalDays)}`,
        `Weekdays: ${formatNumber(r.weekdays)}; weekend days: ${formatNumber(r.weekendDays)} (public holidays are not excluded)`,
      ],
    });
  }

  const today = () => toISODate(todayCalendarDate());

  const share = useShareable({
    capture: () => ({ ...values, includeEnd: flag(includeEnd) }),
    restore: (inputs) => {
      const next = pickInputs({ start: "", end: "" }, inputs);
      const inclusive = readFlag(inputs.includeEnd);
      if (next) setValues(next);
      if (inclusive !== undefined) setIncludeEnd(inclusive);
      return next !== null;
    },
    calculate,
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <CalculatorForm
        onCalculate={share.submit}
        onReset={reset}
        submitLabel="Calculate difference"
      >
        {(["start", "end"] as const).map((key) => (
          <Field
            key={key}
            id={key}
            label={key === "start" ? "Start date" : "End date"}
            error={errors[key]}
          >
            <div className="flex gap-2">
              <Input
                id={key}
                type="date"
                min="0001-01-01"
                max="9999-12-31"
                value={values[key]}
                error={errors[key]}
                onChange={(e) =>
                  setValues((v) => ({ ...v, [key]: e.target.value }))
                }
              />
              <button
                type="button"
                onClick={() => setValues((v) => ({ ...v, [key]: today() }))}
                className="shrink-0 rounded-lg border border-border px-3 text-sm text-fg-muted hover:bg-surface-muted hover:text-fg"
              >
                Today
              </button>
            </div>
          </Field>
        ))}
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={includeEnd}
            onChange={(e) => setIncludeEnd(e.target.checked)}
            className="size-4 accent-primary"
          />
          Include the end date (add 1 day)
        </label>
      </CalculatorForm>
      <ResultPanel
        title="Date Difference Calculator"
        result={result}
        inputs={share.inputs}
      />
    </div>
  );
}
