"use client";

import { useState } from "react";
import { z } from "zod";
import { CalculatorForm } from "@/components/calculator/calculator-form";
import { NumberField } from "@/components/calculator/number-field";
import { ResultPanel } from "@/components/calculator/result-panel";
import { useCalculatorForm } from "@/components/calculator/use-calculator-form";
import {
  flag,
  oneOf,
  readFlag,
  useShareableForm,
} from "@/components/calculator/use-shareable";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatINR } from "@/lib/money";
import { numberField } from "@/lib/validation";
import type { CalculationResult } from "../types";
import { hraExemption } from "./logic";
import { TAX_RULES } from "./rules";
import { TaxYearNotice } from "./tax-year-notice";

const empty = { basic: "", hra: "", rent: "" };
const schema = z.object({
  basic: numberField({ label: "Basic salary + DA", min: 1 }),
  hra: numberField({ label: "HRA received", min: 0 }),
  rent: numberField({ label: "Rent paid", min: 0 }),
});

export default function HraForm() {
  const [metro, setMetro] = useState(true);
  const [period, setPeriod] = useState<"month" | "year">("month");
  const form = useCalculatorForm<typeof empty, CalculationResult>(empty);
  const per = period === "month" ? "per month" : "per year";

  function calculate() {
    const d = form.parse(schema);
    if (!d) return;
    const k = period === "month" ? 12 : 1;
    form.run(() => {
      const r = hraExemption({
        basic: d.basic * k,
        hra: d.hra * k,
        rent: d.rent * k,
        metro,
      });
      return {
        rows: [
          {
            label: "Exempt HRA (per year)",
            value: formatINR(r.exemption),
            primary: true,
          },
          { label: "Taxable HRA (per year)", value: formatINR(r.taxable) },
          {
            label: "Exempt HRA (per month)",
            value: formatINR(r.exemption / 12),
          },
        ],
        steps: [
          "Exemption is the least of:",
          ...r.options.map((o) => `${o.label} = ${formatINR(o.value)} a year`),
          `So ${formatINR(r.exemption)} is exempt and ${formatINR(r.taxable)} is taxable`,
        ],
      };
    });
  }

  const share = useShareableForm(form, empty, calculate, {
    capture: () => ({ metro: flag(metro), period }),
    restore: (inputs) => {
      const m = readFlag(inputs.metro);
      const p = oneOf(inputs.period, ["month", "year"] as const);
      if (m !== undefined) setMetro(m);
      if (p) setPeriod(p);
      return m !== undefined || Boolean(p);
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
            setMetro(true);
          }}
        >
          <SegmentedControl
            name="period"
            legend="Amounts entered"
            value={period}
            options={[
              { value: "month", label: "Monthly" },
              { value: "year", label: "Yearly" },
            ]}
            onChange={(p) => {
              setPeriod(p);
              form.clearResult();
            }}
          />
          <NumberField
            id="basic"
            label={`Basic salary + DA (${per})`}
            prefix="₹"
            placeholder="50,000"
            {...form.bind("basic")}
          />
          <NumberField
            id="hra"
            label={`HRA received (${per})`}
            prefix="₹"
            placeholder="20,000"
            {...form.bind("hra")}
          />
          <NumberField
            id="rent"
            label={`Rent paid (${per})`}
            prefix="₹"
            placeholder="25,000"
            {...form.bind("rent")}
          />
          <SegmentedControl
            name="city"
            legend="City you live in"
            value={metro ? "metro" : "other"}
            options={[
              { value: "metro", label: "Metro (50%)" },
              { value: "other", label: "Other city (40%)" },
            ]}
            onChange={(v) => {
              setMetro(v === "metro");
              form.clearResult();
            }}
          />
          <p className="text-xs text-fg-muted">
            50% cities for {TAX_RULES.label}:{" "}
            {TAX_RULES.hraMetroCities.join(", ")}. HRA exemption is only
            available in the old tax regime.
          </p>
        </CalculatorForm>
        <ResultPanel
          title="HRA Exemption"
          result={form.result}
          error={form.error}
          inputs={share.inputs}
        />
      </div>
    </div>
  );
}
