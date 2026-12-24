"use client";

import { useState } from "react";
import { z } from "zod";
import { CalculatorForm } from "@/components/calculator/calculator-form";
import { DataTable } from "@/components/calculator/data-table";
import { NumberField } from "@/components/calculator/number-field";
import { ResultPanel } from "@/components/calculator/result-panel";
import { useCalculatorForm } from "@/components/calculator/use-calculator-form";
import { oneOf, useShareableForm } from "@/components/calculator/use-shareable";
import { Field, Select } from "@/components/ui/field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatINR, formatPercent } from "@/lib/money";
import { numberField } from "@/lib/validation";
import type { CalculationResult } from "../types";
import {
  calculateTax,
  compareRegimes,
  type TaxInput,
  type TaxResult,
} from "./logic";
import { TAX_RULES, type AgeGroup, type Regime } from "./rules";
import { TaxYearNotice } from "./tax-year-notice";

const L = TAX_RULES.limits;
const inr = (n: number) => formatINR(n);

const deductionFields = [
  {
    id: "section80C",
    label: "80C investments",
    hint: `EPF, PPF, ELSS, LIC, tuition fees… (max ${inr(L.section80C)})`,
  },
  {
    id: "section80D",
    label: "80D health insurance",
    hint: "Premiums for self, family and parents",
  },
  {
    id: "section80CCD1B",
    label: "80CCD(1B) NPS",
    hint: `Your own extra NPS contribution (max ${inr(L.section80CCD1B)})`,
  },
  {
    id: "homeLoanInterest",
    label: "Home loan interest",
    hint: `Self-occupied house, section 24(b) (max ${inr(L.homeLoanInterest)})`,
  },
  {
    id: "hraExemption",
    label: "HRA exemption",
    hint: "Use the HRA calculator to work this out",
  },
  {
    id: "professionalTax",
    label: "Professional tax paid",
    hint: "Deducted from salary in the old regime",
  },
  {
    id: "other",
    label: "Other deductions",
    hint: "80E, 80G, 80TTA/80TTB and similar",
  },
] as const;

const empty = {
  salary: "",
  otherIncome: "0",
  employerNps: "0",
  ...Object.fromEntries(deductionFields.map((f) => [f.id, "0"])),
} as Record<string, string>;

const amount = (label: string) => numberField({ label, min: 0 });
const schema = z.object({
  salary: amount("Salary"),
  otherIncome: amount("Other income"),
  employerNps: amount("Employer NPS contribution"),
  ...Object.fromEntries(deductionFields.map((f) => [f.id, amount(f.label)])),
});

const ageOptions: { value: AgeGroup; label: string }[] = [
  { value: "below60", label: "Below 60 years" },
  { value: "senior", label: "60 to 79 years" },
  { value: "superSenior", label: "80 years or more" },
];

function summaryRows(r: TaxResult) {
  return [
    { label: "Gross income", value: inr(r.grossIncome) },
    { label: "Standard deduction", value: inr(r.standardDeduction) },
    { label: "Other deductions", value: inr(r.deductions) },
    { label: "Taxable income", value: inr(r.taxableIncome) },
    { label: "Tax on slabs", value: inr(r.slabTax) },
    { label: "Rebate (87A)", value: inr(r.rebate) },
    { label: "Surcharge", value: inr(r.surcharge) },
    { label: `Cess (${TAX_RULES.cess}%)`, value: inr(r.cess) },
  ];
}

function slabLabel(from: number, to: number) {
  return to === Infinity ? `Above ${inr(from)}` : `${inr(from)} – ${inr(to)}`;
}

type Outcome =
  | { kind: "tax"; result: TaxResult; view: CalculationResult }
  | {
      kind: "compare";
      data: ReturnType<typeof compareRegimes>;
      view: CalculationResult;
    };

export default function IncomeTaxForm({ view }: { view: "tax" | "compare" }) {
  const [regime, setRegime] = useState<Regime>("new");
  const [age, setAge] = useState<AgeGroup>("below60");
  const form = useCalculatorForm<Record<string, string>, Outcome>(empty);
  const showDeductions = view === "compare" || regime === "old";

  function calculate() {
    const d = form.parse(schema) as Record<string, number> | null;
    if (!d) return;
    const input: TaxInput = {
      salary: d.salary,
      otherIncome: d.otherIncome,
      age,
      deductions: {
        section80C: d.section80C,
        section80D: d.section80D,
        section80CCD1B: d.section80CCD1B,
        homeLoanInterest: d.homeLoanInterest,
        hraExemption: d.hraExemption,
        professionalTax: d.professionalTax,
        other: d.other,
        employerNps: d.employerNps,
      },
    };
    form.run(() => {
      if (view === "tax") {
        const result = calculateTax(input, regime);
        return {
          kind: "tax",
          result,
          view: {
            rows: [
              {
                label: `Total tax (${regime} regime, ${TAX_RULES.label})`,
                value: inr(result.totalTax),
                primary: true,
              },
              ...summaryRows(result),
              {
                label: "Effective tax rate",
                value: formatPercent(result.effectiveRate),
              },
              {
                label: "Monthly tax (approx.)",
                value: inr(result.totalTax / 12),
              },
            ],
            steps: result.steps,
          },
        };
      }
      const data = compareRegimes(input);
      const verdict =
        data.better === "equal"
          ? "Both regimes give the same tax"
          : `${data.better === "new" ? "New" : "Old"} regime saves ${inr(data.savings)}`;
      return {
        kind: "compare",
        data,
        view: {
          rows: [
            {
              label: `Better option for ${TAX_RULES.label}`,
              value: verdict,
              primary: true,
            },
            {
              label: "Tax under new regime",
              value: inr(data.newRegime.totalTax),
            },
            {
              label: "Tax under old regime",
              value: inr(data.oldRegime.totalTax),
            },
          ],
        },
      };
    });
  }

  const r = form.result;
  const share = useShareableForm(form, empty, calculate, {
    capture: () => ({ regime, age }),
    restore: (inputs) => {
      const r = oneOf(inputs.regime, ["new", "old"] as const);
      const a = oneOf(inputs.age, [
        "below60",
        "senior",
        "superSenior",
      ] as const);
      if (r) setRegime(r);
      if (a) setAge(a);
      return Boolean(r || a);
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
            setAge("below60");
            setRegime("new");
          }}
        >
          {view === "tax" && (
            <SegmentedControl
              name="regime"
              legend="Tax regime"
              value={regime}
              options={[
                { value: "new", label: "New regime (default)" },
                { value: "old", label: "Old regime" },
              ]}
              onChange={(next) => {
                setRegime(next);
                form.clearResult();
              }}
            />
          )}
          <Field id="age" label="Your age">
            <Select
              id="age"
              value={age}
              onChange={(e) => setAge(e.target.value as AgeGroup)}
            >
              {ageOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>
          <NumberField
            id="salary"
            label="Gross salary or pension (per year)"
            prefix="₹"
            placeholder="15,00,000"
            hint="Before standard deduction. Enter 0 if you have no salary."
            {...form.bind("salary")}
          />
          <NumberField
            id="otherIncome"
            label="Other income (per year)"
            prefix="₹"
            hint="Interest, rent (after 30% deduction), freelance profit… taxed at slab rates"
            {...form.bind("otherIncome")}
          />
          <NumberField
            id="employerNps"
            label="Employer NPS contribution, 80CCD(2)"
            prefix="₹"
            hint="Allowed in both regimes (up to 14% of basic in the new regime, 10% in the old)"
            {...form.bind("employerNps")}
          />
          {showDeductions && (
            <fieldset className="rounded-xl border border-border p-4">
              <legend className="px-1 text-sm font-medium">
                Old regime deductions (per year)
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                {deductionFields.map((f) => (
                  <NumberField
                    key={f.id}
                    id={f.id}
                    label={f.label}
                    prefix="₹"
                    hint={f.hint}
                    {...form.bind(f.id)}
                  />
                ))}
              </div>
            </fieldset>
          )}
        </CalculatorForm>
        <ResultPanel
          title={
            view === "tax" ? "Income Tax Calculator" : "Old vs New Tax Regime"
          }
          result={r?.view ?? null}
          error={form.error}
          inputs={share.inputs}
        />
      </div>

      {r?.kind === "tax" && (
        <DataTable
          caption={`Slab-wise tax (${r.result.regime} regime)`}
          headers={["Income slab", "Rate", "Income in slab", "Tax"]}
          rows={r.result.slabs.map((s) => [
            slabLabel(s.from, s.to),
            `${s.rate}%`,
            inr(s.income),
            inr(s.tax),
          ])}
          footer={[
            "Total",
            "",
            inr(r.result.taxableIncome),
            inr(r.result.slabTax),
          ]}
        />
      )}
      {r?.kind === "compare" && (
        <DataTable
          caption="Side-by-side comparison"
          headers={["", "New regime", "Old regime"]}
          rows={[
            ...summaryRows(r.data.newRegime).map((row, i) => [
              row.label,
              row.value,
              summaryRows(r.data.oldRegime)[i].value,
            ]),
            [
              "Effective tax rate",
              formatPercent(r.data.newRegime.effectiveRate),
              formatPercent(r.data.oldRegime.effectiveRate),
            ],
          ]}
          footer={[
            "Total tax",
            inr(r.data.newRegime.totalTax),
            inr(r.data.oldRegime.totalTax),
          ]}
        />
      )}
    </div>
  );
}
