"use client";

import { useState } from "react";
import { z } from "zod";
import { BreakdownBar } from "@/components/calculator/breakdown-bar";
import { CalculatorForm } from "@/components/calculator/calculator-form";
import { DataTable } from "@/components/calculator/data-table";
import { NumberField } from "@/components/calculator/number-field";
import { ResultPanel } from "@/components/calculator/result-panel";
import { ScheduleDetails } from "@/components/calculator/schedule-details";
import { useCalculatorForm } from "@/components/calculator/use-calculator-form";
import { useShareableForm } from "@/components/calculator/use-shareable";
import { Field, Select } from "@/components/ui/field";
import { formatINR, inWords } from "@/lib/money";
import { numberField } from "@/lib/validation";
import type { CalculationResult } from "../types";
import { calculateLoan, type LoanResult } from "./logic";

export interface LoanPreset {
  title: string;
  amountLabel: string;
  /** Placeholder hints for a typical loan of this kind. */
  amount: string;
  rate: string;
  tenure: string;
}

const schema = z.object({
  amount: numberField({ label: "Loan amount", min: 1 }),
  rate: numberField({ label: "Interest rate", min: 0, max: 100 }),
  tenure: numberField({ label: "Tenure", min: 1 }),
  unit: z.enum(["years", "months"]),
});

const empty = { amount: "", rate: "", tenure: "", unit: "years" };

export default function LoanForm({ preset }: { preset: LoanPreset }) {
  const form = useCalculatorForm<
    typeof empty,
    { loan: LoanResult; view: CalculationResult }
  >(empty);
  const [showMonthly, setShowMonthly] = useState(false);

  function calculate() {
    const data = form.parse(schema);
    if (!data) return;
    const months =
      data.unit === "years" ? Math.round(data.tenure * 12) : data.tenure;
    if (!Number.isInteger(months)) {
      form.setErrors({ tenure: "Tenure in months must be a whole number" });
      return;
    }
    form.run(() => {
      const loan = calculateLoan({
        principal: data.amount,
        annualRate: data.rate,
        months,
      });
      const words = inWords(data.amount);
      return {
        loan,
        view: {
          rows: [
            { label: "Monthly EMI", value: formatINR(loan.emi), primary: true },
            {
              label: "Loan amount",
              value: `${formatINR(data.amount)}${words ? ` (${words})` : ""}`,
            },
            { label: "Total interest", value: formatINR(loan.totalInterest) },
            { label: "Total payment", value: formatINR(loan.totalPayment) },
            { label: "Tenure", value: `${months} months` },
          ],
          steps: [
            `Monthly rate r = ${data.rate} ÷ 12 ÷ 100 = ${(data.rate / 1200).toPrecision(6)}`,
            `Number of instalments n = ${months}`,
            `EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1) = ${formatINR(loan.emi, 2)}`,
            `Total payment = EMI × n = ${formatINR(loan.totalPayment, 2)}`,
            `Total interest = total payment − loan amount = ${formatINR(loan.totalInterest, 2)}`,
          ],
        },
      };
    });
  }

  const share = useShareableForm(form, empty, calculate);

  const loan = form.result?.loan;
  const schedule = loan ? (showMonthly ? loan.monthly : loan.yearly) : [];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <CalculatorForm onCalculate={share.submit} onReset={() => form.reset()}>
          <NumberField
            id="amount"
            label={preset.amountLabel}
            prefix="₹"
            placeholder={preset.amount}
            {...form.bind("amount")}
          />
          <NumberField
            id="rate"
            label="Interest rate (per year)"
            suffix="%"
            placeholder={preset.rate}
            {...form.bind("rate")}
          />
          <div className="grid grid-cols-[1fr_auto] gap-3">
            <NumberField
              id="tenure"
              label="Loan tenure"
              placeholder={preset.tenure}
              {...form.bind("tenure")}
            />
            <Field id="unit" label="Unit">
              <Select id="unit" {...form.bind("unit")}>
                <option value="years">Years</option>
                <option value="months">Months</option>
              </Select>
            </Field>
          </div>
        </CalculatorForm>
        <ResultPanel
          title={preset.title}
          result={form.result?.view ?? null}
          error={form.error}
          inputs={share.inputs}
        />
      </div>

      {loan && (
        <>
          <BreakdownBar
            title="Principal vs interest"
            parts={[
              {
                label: "Principal",
                value: loan.totalPayment - loan.totalInterest,
                display: formatINR(loan.totalPayment - loan.totalInterest),
              },
              {
                label: "Interest",
                value: loan.totalInterest,
                display: formatINR(loan.totalInterest),
              },
            ]}
          />
          <ScheduleDetails
            summary="Repayment schedule (amortisation table)"
            open
          >
            <div className="flex justify-end px-4 pt-3">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={showMonthly}
                  onChange={(e) => setShowMonthly(e.target.checked)}
                  className="size-4 accent-primary"
                />
                Show month by month
              </label>
            </div>
            <DataTable
              className="rounded-none border-0"
              caption={showMonthly ? "Monthly schedule" : "Yearly schedule"}
              headers={[
                showMonthly ? "Month" : "Year",
                "Principal",
                "Interest",
                "Total paid",
                "Balance",
              ]}
              rows={schedule.map((row) => [
                row.period,
                formatINR(row.principal),
                formatINR(row.interest),
                formatINR(row.payment),
                formatINR(row.balance),
              ])}
            />
          </ScheduleDetails>
        </>
      )}
    </div>
  );
}
