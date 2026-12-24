"use client";

import { z } from "zod";
import { BreakdownBar } from "@/components/calculator/breakdown-bar";
import { CalculatorForm } from "@/components/calculator/calculator-form";
import { NumberField } from "@/components/calculator/number-field";
import { ResultPanel } from "@/components/calculator/result-panel";
import { useCalculatorForm } from "@/components/calculator/use-calculator-form";
import { useShareableForm } from "@/components/calculator/use-shareable";
import { Field, Select } from "@/components/ui/field";
import { formatNumber } from "@/lib/format";
import { formatINR } from "@/lib/money";
import { numberField } from "@/lib/validation";
import type { CalculationResult } from "../types";
import {
  fdCompoundingOptions,
  fixedDeposit,
  recurringDeposit,
  type DepositResult,
  type FdCompounding,
} from "./logic";

type Kind = "fd" | "rd";

const empty = {
  amount: "",
  rate: "",
  years: "",
  months: "0",
  days: "0",
  compounding: "4",
};

export default function DepositForm({ kind }: { kind: Kind }) {
  const isFd = kind === "fd";
  const form = useCalculatorForm<
    typeof empty,
    { data: DepositResult; view: CalculationResult }
  >(empty);

  function calculate() {
    const d = form.parse(
      z.object({
        amount: numberField({
          label: isFd ? "Deposit amount" : "Monthly deposit",
          min: 1,
        }),
        rate: numberField({ label: "Interest rate", min: 0, max: 50 }),
        years: numberField({
          label: "Years",
          min: 0,
          max: isFd ? 30 : 10,
          integer: true,
        }),
        months: numberField({
          label: "Months",
          min: 0,
          max: 11,
          integer: true,
        }),
        days: numberField({ label: "Days", min: 0, max: 365, integer: true }),
        compounding: z.string(),
      }),
    );
    if (!d) return;
    form.run(() => {
      const data = isFd
        ? fixedDeposit({
            principal: d.amount,
            annualRate: d.rate,
            years: d.years,
            months: d.months,
            days: d.days,
            compounding: Number(d.compounding) as FdCompounding,
          })
        : recurringDeposit({
            monthly: d.amount,
            annualRate: d.rate,
            months: d.years * 12 + d.months,
          });
      const n = Number(d.compounding);
      return {
        data,
        view: {
          rows: [
            {
              label: "Maturity amount",
              value: formatINR(data.maturity),
              primary: true,
            },
            {
              label: isFd ? "Deposit" : "Total deposited",
              value: formatINR(data.invested),
            },
            { label: "Interest earned", value: formatINR(data.interest) },
          ],
          steps: isFd
            ? [
                `Tenure t = ${formatNumber(data.tenureYears, 4)} years`,
                n === 0
                  ? `A = P × (1 + r × t) = ${formatINR(data.maturity, 2)}`
                  : `A = P × (1 + r/${n})^(${n} × t) = ${formatINR(data.maturity, 2)}`,
                `Interest = A − P = ${formatINR(data.interest, 2)}`,
              ]
            : [
                `${d.years * 12 + d.months} monthly deposits of ${formatINR(d.amount)}`,
                `Each deposit earns interest compounded quarterly at ${d.rate}% for the months left until maturity`,
                `Maturity = Σ R × (1 + r/4)^(months left ÷ 3) = ${formatINR(data.maturity, 2)}`,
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
            label={isFd ? "Deposit amount" : "Monthly deposit"}
            prefix="₹"
            placeholder={isFd ? "1,00,000" : "5,000"}
            {...form.bind("amount")}
          />
          <NumberField
            id="rate"
            label="Interest rate (per year)"
            suffix="%"
            placeholder="7"
            {...form.bind("rate")}
          />
          <fieldset>
            <legend className="text-sm font-medium">Tenure</legend>
            <div
              className={
                isFd
                  ? "mt-2 grid grid-cols-3 gap-3"
                  : "mt-2 grid grid-cols-2 gap-3"
              }
            >
              <NumberField
                id="years"
                label="Years"
                placeholder="1"
                {...form.bind("years")}
              />
              <NumberField
                id="months"
                label="Months"
                {...form.bind("months")}
              />
              {isFd && (
                <NumberField id="days" label="Days" {...form.bind("days")} />
              )}
            </div>
          </fieldset>
          {isFd && (
            <Field id="compounding" label="Interest compounding">
              <Select id="compounding" {...form.bind("compounding")}>
                {fdCompoundingOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </Field>
          )}
        </CalculatorForm>
        <ResultPanel
          title={isFd ? "FD Calculator" : "RD Calculator"}
          result={r?.view ?? null}
          error={form.error}
          inputs={share.inputs}
        />
      </div>
      {r && (
        <BreakdownBar
          title="Deposits vs interest"
          parts={[
            {
              label: "Deposited",
              value: r.data.invested,
              display: formatINR(r.data.invested),
            },
            {
              label: "Interest",
              value: r.data.interest,
              display: formatINR(r.data.interest),
            },
          ]}
        />
      )}
    </div>
  );
}
