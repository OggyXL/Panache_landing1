"use client";

import { useState } from "react";
import { z } from "zod";
import { BreakdownBar } from "@/components/calculator/breakdown-bar";
import { CalculatorForm } from "@/components/calculator/calculator-form";
import { DataTable } from "@/components/calculator/data-table";
import { NumberField } from "@/components/calculator/number-field";
import { ResultPanel } from "@/components/calculator/result-panel";
import { useCalculatorForm } from "@/components/calculator/use-calculator-form";
import {
  flag,
  oneOf,
  readFlag,
  useShareableForm,
} from "@/components/calculator/use-shareable";
import { Field, Select } from "@/components/ui/field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatINR } from "@/lib/money";
import { numberField } from "@/lib/validation";
import { TaxYearNotice } from "../income-tax/tax-year-notice";
import type { Regime } from "../income-tax/rules";
import type { CalculationResult } from "../types";
import { inHandSalary, type InHandResult, type PfMode } from "./logic";

const empty = {
  ctc: "",
  basicPercent: "50",
  hraPercent: "50",
  professionalTax: "2500",
  monthlyRent: "0",
  extra80C: "0",
  pf: "full",
};

const schema = z.object({
  ctc: numberField({ label: "Annual CTC", min: 1 }),
  basicPercent: numberField({ label: "Basic salary", min: 10, max: 100 }),
  hraPercent: numberField({ label: "HRA", min: 0, max: 100 }),
  professionalTax: numberField({
    label: "Professional tax",
    min: 0,
    max: 2500,
  }),
  monthlyRent: numberField({ label: "Monthly rent", min: 0 }),
  extra80C: numberField({ label: "Other 80C investments", min: 0 }),
  pf: z.enum(["full", "ceiling", "none"]),
});

export default function InHandSalaryForm() {
  const [regime, setRegime] = useState<Regime>("new");
  const [metro, setMetro] = useState(true);
  const [gratuity, setGratuity] = useState(false);
  const form = useCalculatorForm<
    typeof empty,
    { data: InHandResult; view: CalculationResult }
  >(empty);

  function calculate() {
    const d = form.parse(schema);
    if (!d) return;
    form.run(() => {
      const data = inHandSalary({
        ...d,
        pf: d.pf as PfMode,
        gratuityInCtc: gratuity,
        metro,
        regime,
      });
      return {
        data,
        view: {
          rows: [
            {
              label: "Monthly in-hand salary",
              value: formatINR(data.monthlyInHand),
              primary: true,
            },
            {
              label: "Yearly in-hand salary",
              value: formatINR(data.annualInHand),
            },
            { label: "Gross salary", value: formatINR(data.grossSalary) },
            {
              label: "Income tax (yearly)",
              value: formatINR(data.tax.totalTax),
            },
            {
              label: "Employee PF (yearly)",
              value: formatINR(data.employeePf),
            },
          ],
          steps: [
            `Gross salary = CTC − employer PF − gratuity = ${formatINR(data.grossSalary)}`,
            `Deductions from pay: employee PF ${formatINR(data.employeePf)}, professional tax ${formatINR(data.professionalTax)}, income tax ${formatINR(data.tax.totalTax)}`,
            `In-hand = gross − deductions = ${formatINR(data.annualInHand)} a year`,
            `Monthly in-hand = ${formatINR(data.annualInHand)} ÷ 12 = ${formatINR(data.monthlyInHand)}`,
          ],
        },
      };
    });
  }

  const r = form.result?.data;
  const month = (n: number) => formatINR(n / 12);
  const share = useShareableForm(form, empty, calculate, {
    capture: () => ({
      regime,
      metro: flag(metro),
      gratuity: flag(gratuity),
    }),
    restore: (inputs) => {
      const r = oneOf(inputs.regime, ["new", "old"] as const);
      const m = readFlag(inputs.metro);
      const g = readFlag(inputs.gratuity);
      if (r) setRegime(r);
      if (m !== undefined) setMetro(m);
      if (g !== undefined) setGratuity(g);
      return Boolean(r) || m !== undefined || g !== undefined;
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <TaxYearNotice />
      <div className="grid gap-6 lg:grid-cols-2">
        <CalculatorForm
          onCalculate={share.submit}
          onReset={() => {
            form.reset();
            setRegime("new");
            setMetro(true);
            setGratuity(false);
          }}
        >
          <NumberField
            id="ctc"
            label="Annual CTC"
            prefix="₹"
            placeholder="12,00,000"
            {...form.bind("ctc")}
          />
          <div className="grid grid-cols-2 gap-3">
            <NumberField
              id="basicPercent"
              label="Basic (% of CTC)"
              suffix="%"
              {...form.bind("basicPercent")}
            />
            <NumberField
              id="hraPercent"
              label="HRA (% of basic)"
              suffix="%"
              {...form.bind("hraPercent")}
            />
          </div>
          <Field id="pf" label="Provident fund (PF)">
            <Select id="pf" {...form.bind("pf")}>
              <option value="full">12% of basic</option>
              <option value="ceiling">
                12% of basic, capped at ₹25,000 wage (₹3,000/month)
              </option>
              <option value="none">No PF</option>
            </Select>
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={gratuity}
              onChange={(e) => setGratuity(e.target.checked)}
              className="size-4 accent-primary"
            />
            My CTC includes gratuity (4.81% of basic)
          </label>
          <NumberField
            id="professionalTax"
            label="Professional tax (per year)"
            prefix="₹"
            hint="Depends on your state; up to ₹2,500 a year. Enter 0 if none."
            {...form.bind("professionalTax")}
          />
          <SegmentedControl
            name="regime"
            legend="Tax regime"
            value={regime}
            options={[
              { value: "new", label: "New regime" },
              { value: "old", label: "Old regime" },
            ]}
            onChange={(v) => {
              setRegime(v);
              form.clearResult();
            }}
          />
          {regime === "old" && (
            <div className="grid gap-4 rounded-xl border border-border p-4 sm:grid-cols-2">
              <NumberField
                id="monthlyRent"
                label="Rent paid (per month)"
                prefix="₹"
                {...form.bind("monthlyRent")}
              />
              <NumberField
                id="extra80C"
                label="Other 80C investments (per year)"
                prefix="₹"
                hint="Employee PF is counted automatically"
                {...form.bind("extra80C")}
              />
              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input
                  type="checkbox"
                  checked={metro}
                  onChange={(e) => setMetro(e.target.checked)}
                  className="size-4 accent-primary"
                />
                I live in a metro city (50% HRA rule)
              </label>
            </div>
          )}
        </CalculatorForm>
        <ResultPanel
          title="In-hand Salary"
          result={form.result?.view ?? null}
          error={form.error}
          inputs={share.inputs}
        />
      </div>
      {r && (
        <>
          <BreakdownBar
            title="Where your CTC goes (per year)"
            parts={[
              {
                label: "In-hand salary",
                value: r.annualInHand,
                display: formatINR(r.annualInHand),
              },
              {
                label: "PF (employee + employer)",
                value: r.employeePf + r.employerPf,
                display: formatINR(r.employeePf + r.employerPf),
              },
              {
                label: "Income tax",
                value: r.tax.totalTax,
                display: formatINR(r.tax.totalTax),
              },
              {
                label: "Gratuity + professional tax",
                value: r.gratuity + r.professionalTax,
                display: formatINR(r.gratuity + r.professionalTax),
              },
            ]}
          />
          <DataTable
            caption="Salary breakdown"
            headers={["Component", "Monthly", "Yearly"]}
            rows={[
              ["Basic salary", month(r.basic), formatINR(r.basic)],
              ["House rent allowance", month(r.hra), formatINR(r.hra)],
              [
                "Special allowance",
                month(r.specialAllowance),
                formatINR(r.specialAllowance),
              ],
              ["Gross salary", month(r.grossSalary), formatINR(r.grossSalary)],
              [
                "Employer PF (part of CTC)",
                month(r.employerPf),
                formatINR(r.employerPf),
              ],
              [
                "Gratuity (part of CTC)",
                month(r.gratuity),
                formatINR(r.gratuity),
              ],
              ["− Employee PF", month(r.employeePf), formatINR(r.employeePf)],
              [
                "− Professional tax",
                month(r.professionalTax),
                formatINR(r.professionalTax),
              ],
              [
                "− Income tax",
                month(r.tax.totalTax),
                formatINR(r.tax.totalTax),
              ],
            ]}
            footer={[
              "In-hand salary",
              formatINR(r.monthlyInHand),
              formatINR(r.annualInHand),
            ]}
          />
        </>
      )}
    </div>
  );
}
