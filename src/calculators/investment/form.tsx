"use client";

import { z } from "zod";
import { BreakdownBar } from "@/components/calculator/breakdown-bar";
import { CalculatorForm } from "@/components/calculator/calculator-form";
import { DataTable } from "@/components/calculator/data-table";
import { NumberField } from "@/components/calculator/number-field";
import { ResultPanel } from "@/components/calculator/result-panel";
import { useCalculatorForm } from "@/components/calculator/use-calculator-form";
import { useShareableForm } from "@/components/calculator/use-shareable";
import { formatINR, inWords } from "@/lib/money";
import { numberField } from "@/lib/validation";
import type { CalculationResult } from "../types";
import { lumpsum, sip, type InvestmentResult } from "./logic";

type Kind = "sip" | "lumpsum";

const empty = { amount: "", rate: "", years: "", stepUp: "0" };

export default function InvestmentForm({ kind }: { kind: Kind }) {
  const isSip = kind === "sip";
  const form = useCalculatorForm<
    typeof empty,
    { data: InvestmentResult; view: CalculationResult }
  >(empty);

  function calculate() {
    const d = form.parse(
      z.object({
        amount: numberField({
          label: isSip ? "Monthly investment" : "Investment amount",
          min: 1,
        }),
        rate: numberField({ label: "Expected return", min: -50, max: 100 }),
        years: numberField({
          label: "Time period",
          min: 1,
          max: 60,
          integer: true,
        }),
        stepUp: numberField({ label: "Annual step-up", min: 0, max: 100 }),
      }),
    );
    if (!d) return;
    form.run(() => {
      const data = isSip
        ? sip({
            monthly: d.amount,
            annualReturn: d.rate,
            years: d.years,
            stepUp: d.stepUp,
          })
        : lumpsum({ amount: d.amount, annualReturn: d.rate, years: d.years });
      const words = inWords(data.value);
      return {
        data,
        view: {
          rows: [
            {
              label: "Estimated value",
              value: `${formatINR(data.value)}${words ? ` (${words})` : ""}`,
              primary: true,
            },
            { label: "Amount invested", value: formatINR(data.invested) },
            { label: "Estimated returns", value: formatINR(data.gains) },
          ],
          steps: isSip
            ? [
                `Monthly rate i = ${d.rate} ÷ 12 ÷ 100 = ${(d.rate / 1200).toPrecision(6)}`,
                `Instalments n = ${d.years} × 12 = ${d.years * 12}`,
                d.stepUp > 0
                  ? `Each year the instalment rises by ${d.stepUp}%; every instalment compounds monthly until the end`
                  : `FV = P × ((1 + i)^n − 1) ÷ i × (1 + i) = ${formatINR(data.value)}`,
                `Returns = value − invested = ${formatINR(data.gains)}`,
              ]
            : [
                `FV = P × (1 + r)^t = ${d.amount} × (1 + ${d.rate / 100})^${d.years} = ${formatINR(data.value)}`,
                `Returns = value − invested = ${formatINR(data.gains)}`,
              ],
        },
      };
    });
  }

  const r = form.result;
  const share = useShareableForm(form, empty, calculate);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <CalculatorForm onCalculate={share.submit} onReset={() => form.reset()}>
          <NumberField
            id="amount"
            label={isSip ? "Monthly investment" : "Total investment"}
            prefix="₹"
            placeholder={isSip ? "10,000" : "1,00,000"}
            {...form.bind("amount")}
          />
          <NumberField
            id="rate"
            label="Expected return rate (per year)"
            suffix="%"
            placeholder="12"
            {...form.bind("rate")}
          />
          <NumberField
            id="years"
            label="Time period"
            suffix="years"
            placeholder="10"
            {...form.bind("years")}
          />
          {isSip && (
            <NumberField
              id="stepUp"
              label="Annual step-up (optional)"
              suffix="%"
              hint="Increase your SIP by this percentage every year."
              {...form.bind("stepUp")}
            />
          )}
        </CalculatorForm>
        <ResultPanel
          title={isSip ? "SIP Calculator" : "Lumpsum Calculator"}
          result={r?.view ?? null}
          error={form.error}
          inputs={share.inputs}
        />
      </div>
      {r && (
        <>
          <BreakdownBar
            title="Invested vs returns"
            parts={[
              {
                label: "Invested",
                value: r.data.invested,
                display: formatINR(r.data.invested),
              },
              {
                label: "Returns",
                value: r.data.gains,
                display: formatINR(r.data.gains),
              },
            ]}
          />
          <DataTable
            caption="Year-by-year projection"
            headers={["Year", "Invested", "Value", "Returns"]}
            rows={r.data.yearly.map((y) => [
              y.year,
              formatINR(y.invested),
              formatINR(y.value),
              formatINR(y.value - y.invested),
            ])}
          />
        </>
      )}
    </div>
  );
}
