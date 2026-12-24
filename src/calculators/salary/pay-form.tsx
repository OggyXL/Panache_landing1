"use client";

import { z } from "zod";
import { CalculatorForm } from "@/components/calculator/calculator-form";
import { NumberField } from "@/components/calculator/number-field";
import { ResultPanel } from "@/components/calculator/result-panel";
import { useCalculatorForm } from "@/components/calculator/use-calculator-form";
import { useShareableForm } from "@/components/calculator/use-shareable";
import { Field, Select } from "@/components/ui/field";
import { formatINR } from "@/lib/money";
import { numberField } from "@/lib/validation";
import type { CalculationResult } from "../types";
import { convertPay, payPeriods, type PayPeriod } from "./logic";

const empty = {
  amount: "",
  period: "month",
  hoursPerDay: "8",
  daysPerWeek: "5",
};
const schema = z.object({
  amount: numberField({ label: "Salary", min: 0.01 }),
  period: z.enum(["hour", "day", "week", "month", "year"]),
  hoursPerDay: numberField({ label: "Hours per day", min: 0.5, max: 24 }),
  daysPerWeek: numberField({ label: "Days per week", min: 0.5, max: 7 }),
});

export default function PayForm() {
  const form = useCalculatorForm<typeof empty, CalculationResult>(empty);

  function calculate() {
    const d = form.parse(schema);
    if (!d) return;
    form.run(() => {
      const pay = convertPay({ ...d, period: d.period as PayPeriod });
      return {
        rows: [
          { label: "Yearly salary", value: formatINR(pay.year), primary: true },
          { label: "Monthly", value: formatINR(pay.month) },
          { label: "Weekly", value: formatINR(pay.week) },
          { label: "Daily", value: formatINR(pay.day, 2) },
          { label: "Hourly", value: formatINR(pay.hour, 2) },
        ],
        steps: [
          `Working pattern: ${d.hoursPerDay} hours × ${d.daysPerWeek} days × 52 weeks = ${d.hoursPerDay * d.daysPerWeek * 52} hours a year`,
          `Yearly salary = ${formatINR(pay.year)}; monthly = yearly ÷ 12; weekly = yearly ÷ 52`,
        ],
      };
    });
  }

  const share = useShareableForm(form, empty, calculate);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <CalculatorForm onCalculate={share.submit} onReset={() => form.reset()}>
        <div className="grid grid-cols-[1fr_auto] gap-3">
          <NumberField
            id="amount"
            label="Salary amount"
            prefix="₹"
            placeholder="50,000"
            {...form.bind("amount")}
          />
          <Field id="period" label="Paid">
            <Select id="period" {...form.bind("period")}>
              {payPeriods.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            id="hoursPerDay"
            label="Hours per day"
            {...form.bind("hoursPerDay")}
          />
          <NumberField
            id="daysPerWeek"
            label="Days per week"
            {...form.bind("daysPerWeek")}
          />
        </div>
      </CalculatorForm>
      <ResultPanel
        title="Salary Calculator"
        result={form.result}
        error={form.error}
        inputs={share.inputs}
      />
    </div>
  );
}
