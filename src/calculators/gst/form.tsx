"use client";

import { useState } from "react";
import { z } from "zod";
import { CalculatorForm } from "@/components/calculator/calculator-form";
import { NumberField } from "@/components/calculator/number-field";
import { ResultPanel } from "@/components/calculator/result-panel";
import { useCalculatorForm } from "@/components/calculator/use-calculator-form";
import { oneOf, useShareableForm } from "@/components/calculator/use-shareable";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatINR } from "@/lib/money";
import { numberField } from "@/lib/validation";
import type { CalculationResult } from "../types";
import {
  calculateGst,
  GST_RATES,
  GST_RATES_EFFECTIVE,
  type GstMode,
  type SupplyType,
} from "./logic";

const empty = { amount: "", rate: "18" };

const schema = z.object({
  amount: numberField({ label: "Amount", min: 0.01 }),
  rate: numberField({ label: "GST rate", min: 0, max: 100 }),
});

export default function GstForm() {
  const [mode, setMode] = useState<GstMode>("exclusive");
  const [supply, setSupply] = useState<SupplyType>("intra");
  const form = useCalculatorForm<typeof empty, CalculationResult>(empty);

  function calculate() {
    const d = form.parse(schema);
    if (!d) return;
    form.run(() => {
      const r = calculateGst({ amount: d.amount, rate: d.rate, mode, supply });
      const money = (n: number) => formatINR(n, 2);
      return {
        rows: [
          {
            label:
              mode === "exclusive"
                ? "Total (incl. GST)"
                : "Net amount (excl. GST)",
            value: money(mode === "exclusive" ? r.gross : r.net),
            primary: true,
          },
          { label: `GST at ${d.rate}%`, value: money(r.gst) },
          {
            label: mode === "exclusive" ? "Net amount" : "Total (incl. GST)",
            value: money(mode === "exclusive" ? r.net : r.gross),
          },
          ...(supply === "intra"
            ? [
                { label: `CGST (${d.rate / 2}%)`, value: money(r.cgst) },
                { label: `SGST/UTGST (${d.rate / 2}%)`, value: money(r.sgst) },
              ]
            : [{ label: `IGST (${d.rate}%)`, value: money(r.igst) }]),
        ],
        steps: [
          ...r.steps.map((s) =>
            s.replace(/(\d+\.\d{3,})/g, (m) => Number(m).toFixed(2)),
          ),
          supply === "intra"
            ? "Intra-state supply: GST is split equally into CGST and SGST/UTGST"
            : "Inter-state supply: the full GST is charged as IGST",
        ],
      };
    });
  }

  const clear = () => form.clearResult();
  const share = useShareableForm(form, empty, calculate, {
    capture: () => ({ mode, supply }),
    restore: (inputs) => {
      const m = oneOf(inputs.mode, ["exclusive", "inclusive"] as const);
      const s = oneOf(inputs.supply, ["intra", "inter"] as const);
      if (m) setMode(m);
      if (s) setSupply(s);
      return Boolean(m || s);
    },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <CalculatorForm
        onCalculate={share.submit}
        onReset={() => {
          form.reset();
          setMode("exclusive");
          setSupply("intra");
        }}
      >
        <SegmentedControl
          name="gst-mode"
          legend="Calculation"
          value={mode}
          options={[
            { value: "exclusive", label: "Add GST" },
            { value: "inclusive", label: "Remove GST" },
          ]}
          onChange={(m) => {
            setMode(m);
            clear();
          }}
        />
        <NumberField
          id="amount"
          label={
            mode === "exclusive" ? "Amount before GST" : "Amount including GST"
          }
          prefix="₹"
          placeholder="1,000"
          {...form.bind("amount")}
        />
        <fieldset>
          <legend className="text-sm font-medium">GST rate</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {GST_RATES.map((rate) => (
              <button
                key={rate}
                type="button"
                aria-pressed={form.values.rate === String(rate)}
                onClick={() =>
                  form.setValues((v) => ({ ...v, rate: String(rate) }))
                }
                className="h-9 rounded-full border border-border px-4 text-sm transition-colors hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-fg"
              >
                {rate}%
              </button>
            ))}
          </div>
          <NumberField
            id="rate"
            label="Or enter a rate"
            suffix="%"
            className="mt-3"
            hint={`Main slabs since ${GST_RATES_EFFECTIVE}: 5%, 18% and 40% (12% and 28% were removed).`}
            {...form.bind("rate")}
          />
        </fieldset>
        <SegmentedControl
          name="supply"
          legend="Type of supply"
          value={supply}
          options={[
            { value: "intra", label: "Within state (CGST + SGST)" },
            { value: "inter", label: "Between states (IGST)" },
          ]}
          onChange={(s) => {
            setSupply(s);
            clear();
          }}
        />
      </CalculatorForm>
      <ResultPanel
        title="GST Calculator"
        result={form.result}
        error={form.error}
        inputs={share.inputs}
      />
    </div>
  );
}
