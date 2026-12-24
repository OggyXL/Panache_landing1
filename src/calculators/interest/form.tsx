"use client";

import { useState } from "react";
import { z } from "zod";
import { BreakdownBar } from "@/components/calculator/breakdown-bar";
import { CalculatorForm } from "@/components/calculator/calculator-form";
import { DataTable } from "@/components/calculator/data-table";
import { NumberField } from "@/components/calculator/number-field";
import { ResultPanel } from "@/components/calculator/result-panel";
import { useCalculatorForm } from "@/components/calculator/use-calculator-form";
import { oneOf, useShareableForm } from "@/components/calculator/use-shareable";
import { Field, Select } from "@/components/ui/field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatNumber } from "@/lib/format";
import { formatINR, formatPercent } from "@/lib/money";
import { numberField } from "@/lib/validation";
import type { CalculationResult } from "../types";
import {
  compoundInterest,
  compoundingOptions,
  effectiveAnnualRate,
  simpleInterest,
  type Compounding,
  type InterestResult,
} from "./logic";

type Mode = "simple" | "compound";

const schema = z.object({
  principal: numberField({ label: "Principal", min: 0.01 }),
  rate: numberField({ label: "Interest rate", min: 0, max: 100 }),
  years: numberField({ label: "Years", min: 0, integer: true }),
  months: numberField({ label: "Months", min: 0, max: 11, integer: true }),
  compounding: z.string(),
});

const empty = {
  principal: "",
  rate: "",
  years: "",
  months: "0",
  compounding: "4",
};

const yearLabel = (y: number) =>
  Number.isInteger(y) ? String(y) : `${formatNumber(y, 2)} (part)`;

export default function InterestForm({ mode: fixed }: { mode?: Mode }) {
  const [mode, setMode] = useState<Mode>(fixed ?? "compound");
  const form = useCalculatorForm<
    typeof empty,
    { data: InterestResult; principal: number; view: CalculationResult }
  >(empty);

  function calculate() {
    const d = form.parse(schema);
    if (!d) return;
    const years = d.years + d.months / 12;
    if (years <= 0) {
      form.setErrors({ years: "Time period must be greater than 0" });
      return;
    }
    form.run(() => {
      const n = Number(d.compounding) as Compounding;
      const input = { principal: d.principal, annualRate: d.rate, years };
      const data =
        mode === "simple"
          ? simpleInterest(input)
          : compoundInterest({ ...input, compounding: n });
      const freq = compoundingOptions
        .find((o) => o.value === n)
        ?.label.toLowerCase();
      return {
        data,
        principal: d.principal,
        view: {
          rows: [
            {
              label:
                mode === "simple" ? "Simple interest" : "Compound interest",
              value: formatINR(data.interest, 2),
              primary: true,
            },
            { label: "Principal", value: formatINR(d.principal, 2) },
            { label: "Total amount", value: formatINR(data.amount, 2) },
            ...(mode === "compound"
              ? [
                  {
                    label: "Effective annual rate",
                    value: formatPercent(effectiveAnnualRate(d.rate, n), 3),
                  },
                ]
              : []),
          ],
          steps:
            mode === "simple"
              ? [
                  `Time T = ${formatNumber(years, 4)} years`,
                  `SI = P × R × T ÷ 100 = ${d.principal} × ${d.rate} × ${formatNumber(years, 4)} ÷ 100 = ${formatINR(data.interest, 2)}`,
                  `Amount = P + SI = ${formatINR(data.amount, 2)}`,
                ]
              : [
                  `Compounded ${freq}: n = ${n} times a year, t = ${formatNumber(years, 4)} years`,
                  `A = P × (1 + r/n)^(n·t) = ${d.principal} × (1 + ${d.rate / 100}/${n})^(${formatNumber(n * years, 4)}) = ${formatINR(data.amount, 2)}`,
                  `Interest = A − P = ${formatINR(data.interest, 2)}`,
                ],
        },
      };
    });
  }

  const r = form.result;
  const share = useShareableForm(form, empty, calculate, {
    capture: (): Record<string, string> => (fixed ? {} : { mode }),
    restore: (inputs) => {
      const m = fixed
        ? undefined
        : oneOf(inputs.mode, ["simple", "compound"] as const);
      if (m) setMode(m);
      return Boolean(m);
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <CalculatorForm onCalculate={share.submit} onReset={() => form.reset()}>
          {!fixed && (
            <SegmentedControl
              name="interest-type"
              legend="Interest type"
              value={mode}
              options={[
                { value: "compound", label: "Compound" },
                { value: "simple", label: "Simple" },
              ]}
              onChange={(m) => {
                setMode(m);
                form.clearResult();
              }}
            />
          )}
          <NumberField
            id="principal"
            label="Principal amount"
            prefix="₹"
            placeholder="1,00,000"
            {...form.bind("principal")}
          />
          <NumberField
            id="rate"
            label="Interest rate (per year)"
            suffix="%"
            placeholder="8"
            {...form.bind("rate")}
          />
          <div className="grid grid-cols-2 gap-3">
            <NumberField
              id="years"
              label="Years"
              placeholder="5"
              {...form.bind("years")}
            />
            <NumberField id="months" label="Months" {...form.bind("months")} />
          </div>
          {mode === "compound" && (
            <Field id="compounding" label="Compounding frequency">
              <Select id="compounding" {...form.bind("compounding")}>
                {compoundingOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </Field>
          )}
        </CalculatorForm>
        <ResultPanel
          title={mode === "simple" ? "Simple Interest" : "Compound Interest"}
          result={r?.view ?? null}
          error={form.error}
          inputs={share.inputs}
        />
      </div>
      {r && (
        <>
          <BreakdownBar
            title="Principal vs interest"
            parts={[
              {
                label: "Principal",
                value: r.principal,
                display: formatINR(r.principal),
              },
              {
                label: "Interest",
                value: r.data.interest,
                display: formatINR(r.data.interest),
              },
            ]}
          />
          <DataTable
            caption="Year-by-year growth"
            headers={["Year", "Interest earned", "Balance"]}
            rows={r.data.yearly.map((y) => [
              yearLabel(y.year),
              formatINR(y.interest),
              formatINR(y.balance),
            ])}
          />
        </>
      )}
    </div>
  );
}
