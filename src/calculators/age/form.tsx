"use client";

import { useState } from "react";
import { z } from "zod";
import { CalculatorForm } from "@/components/calculator/calculator-form";
import { ResultPanel } from "@/components/calculator/result-panel";
import {
  pickInputs,
  useShareable,
} from "@/components/calculator/use-shareable";
import { Field, Input } from "@/components/ui/field";
import { formatLongDate } from "@/lib/calendar";
import { formatNumber } from "@/lib/format";
import { dateField, fieldErrors } from "@/lib/validation";
import type { CalculationResult } from "../types";
import {
  calculateAge,
  parseISODate,
  todayCalendarDate,
  toISODate,
} from "./logic";

const longDate = formatLongDate;

const plural = (n: number, unit: string) =>
  `${formatNumber(n)} ${unit}${n === 1 ? "" : "s"}`;

const schema = z
  .object({
    birth: dateField("Date of birth").refine(
      (v) => parseISODate(v) !== null,
      "Enter a real date",
    ),
    // Empty means "today", resolved at calculation time so it is never stale.
    asOf: z
      .string()
      .refine((v) => v === "" || parseISODate(v) !== null, "Enter a real date"),
  })
  .refine(
    ({ birth, asOf }) => (asOf || toISODate(todayCalendarDate())) >= birth,
    {
      path: ["birth"],
      error: "Date of birth cannot be after the 'as of' date",
    },
  );

export default function AgeForm() {
  const [values, setValues] = useState({ birth: "", asOf: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<CalculationResult | null>(null);

  function reset() {
    setValues({ birth: "", asOf: "" });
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
    const birth = parseISODate(parsed.data.birth)!;
    const asOf = parsed.data.asOf
      ? parseISODate(parsed.data.asOf)!
      : todayCalendarDate();
    const age = calculateAge(birth, asOf);
    const next = age.nextBirthday;

    setResult({
      rows: [
        {
          label: `Age on ${longDate(asOf)}`,
          value: `${plural(age.years, "year")}, ${plural(age.months, "month")}, ${plural(age.days, "day")}`,
          primary: true,
        },
        { label: "Total days lived", value: formatNumber(age.totalDays) },
        {
          label: "Total weeks",
          value: `${formatNumber(age.totalWeeks)} weeks, ${plural(age.totalDays % 7, "day")}`,
        },
        { label: "Total months", value: formatNumber(age.totalMonths) },
        { label: "Born on a", value: age.bornOn },
        {
          label: "Next birthday",
          value:
            next.daysUntil === 0
              ? `Today! Turning ${next.turning}`
              : `${longDate(next.date)} (${next.weekday}), in ${plural(next.daysUntil, "day")}`,
        },
      ],
      steps: [
        `Whole calendar months from ${longDate(birth)} to ${longDate(asOf)}: ${age.totalMonths} = ${plural(age.years, "year")} ${plural(age.months, "month")}`,
        `Remaining days after the last whole month: ${plural(age.days, "day")}`,
        `Total days between the two dates (leap years included): ${formatNumber(age.totalDays)}`,
      ],
    });
  }

  const share = useShareable({
    capture: () => values,
    restore: (inputs) => {
      const next = pickInputs({ birth: "", asOf: "" }, inputs);
      if (next) setValues(next);
      return next !== null;
    },
    calculate,
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <CalculatorForm
        onCalculate={share.submit}
        onReset={reset}
        submitLabel="Calculate age"
      >
        <Field id="birth" label="Date of birth" error={errors.birth}>
          <Input
            id="birth"
            type="date"
            min="0001-01-01"
            max="9999-12-31"
            value={values.birth}
            error={errors.birth}
            onChange={(e) =>
              setValues((v) => ({ ...v, birth: e.target.value }))
            }
          />
        </Field>
        <Field
          id="asOf"
          label="Age as of"
          hint="Leave empty to use today's date."
          error={errors.asOf}
        >
          <Input
            id="asOf"
            type="date"
            min="0001-01-01"
            max="9999-12-31"
            value={values.asOf}
            error={errors.asOf}
            hint="Leave empty to use today's date."
            onChange={(e) => setValues((v) => ({ ...v, asOf: e.target.value }))}
          />
        </Field>
      </CalculatorForm>
      <ResultPanel
        title="Age Calculator"
        result={result}
        inputs={share.inputs}
      />
    </div>
  );
}
