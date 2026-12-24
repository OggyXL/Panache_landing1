"use client";

import { useState } from "react";
import { BreakdownBar } from "@/components/calculator/breakdown-bar";
import { CalculatorForm } from "@/components/calculator/calculator-form";
import { DataTable } from "@/components/calculator/data-table";
import { NumberField } from "@/components/calculator/number-field";
import { ResultPanel } from "@/components/calculator/result-panel";
import { useShareable } from "@/components/calculator/use-shareable";
import { Field, Select } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { parseInputs } from "./schema";
import {
  FieldError,
  type FormulaMode,
  type FormulaResult,
  type FormulaSpec,
} from "./types";

function initialValues(spec: FormulaSpec) {
  const values: Record<string, string> = {};
  for (const mode of spec.modes)
    for (const input of mode.inputs) values[input.id] ??= input.default ?? "";
  return values;
}

/** Values from a link that belong to `mode`; select values must be valid. */
function restoreValues(mode: FormulaMode, inputs: Record<string, string>) {
  const out: Record<string, string> = {};
  let found = false;
  for (const input of mode.inputs) {
    const value = inputs[input.id];
    if (value === undefined) continue;
    if (
      input.kind === "select" &&
      !input.options.some((o) => o.value === value)
    )
      continue;
    out[input.id] = value;
    found = true;
  }
  return found ? out : null;
}

/** Generic calculator UI driven by a FormulaSpec. */
export function FormulaForm({ spec }: { spec: FormulaSpec }) {
  const [modeId, setModeId] = useState(spec.modes[0].id);
  const [values, setValues] = useState(() => initialValues(spec));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<FormulaResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const mode = spec.modes.find((m) => m.id === modeId) ?? spec.modes[0];

  function clear() {
    setErrors({});
    setResult(null);
    setError(null);
  }

  function calculate() {
    const parsed = parseInputs(mode.inputs, values);
    if (!parsed.ok) {
      setErrors(parsed.errors);
      setResult(null);
      setError(null);
      return;
    }
    try {
      setResult(mode.compute(parsed.numbers, parsed.choices));
      setErrors({});
      setError(null);
    } catch (e) {
      setResult(null);
      if (e instanceof FieldError) {
        setErrors({ [e.field]: e.message });
        setError(null);
      } else {
        setErrors({});
        setError(e instanceof Error ? e.message : "Unable to calculate");
      }
    }
  }

  const share = useShareable({
    capture: () => ({
      ...(spec.modes.length > 1 && { mode: mode.id }),
      ...Object.fromEntries(mode.inputs.map((i) => [i.id, values[i.id]])),
    }),
    restore: (inputs) => {
      const next =
        spec.modes.find((m) => m.id === inputs.mode) ?? spec.modes[0];
      const restored = restoreValues(next, inputs);
      if (!restored) return false;
      setModeId(next.id);
      setValues((v) => ({ ...v, ...restored }));
      return true;
    },
    calculate,
  });

  const modeOptions = spec.modes.map((m) => ({ value: m.id, label: m.label }));
  const useSegments =
    spec.modes.length <= 3 && spec.modes.every((m) => m.label.length <= 22);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <CalculatorForm
          onCalculate={share.submit}
          onReset={() => {
            setValues(initialValues(spec));
            clear();
          }}
        >
          {spec.modes.length > 1 &&
            (useSegments ? (
              <SegmentedControl
                name="mode"
                legend={spec.modeLegend ?? "Calculate"}
                value={modeId}
                options={modeOptions}
                onChange={(id) => {
                  setModeId(id);
                  clear();
                }}
              />
            ) : (
              <Field id="mode" label={spec.modeLegend ?? "Calculate"}>
                <Select
                  id="mode"
                  value={modeId}
                  onChange={(e) => {
                    setModeId(e.target.value);
                    clear();
                  }}
                >
                  {modeOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </Field>
            ))}
          <div className="grid gap-4 sm:grid-cols-2">
            {mode.inputs.map((input) =>
              input.kind === "select" ? (
                <Field
                  key={input.id}
                  id={input.id}
                  label={input.label}
                  hint={input.hint}
                >
                  <Select
                    id={input.id}
                    hint={input.hint}
                    value={values[input.id]}
                    onChange={(e) =>
                      setValues((v) => ({ ...v, [input.id]: e.target.value }))
                    }
                  >
                    {input.options.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </Select>
                </Field>
              ) : (
                <NumberField
                  key={input.id}
                  id={input.id}
                  label={
                    input.optional ? `${input.label} (optional)` : input.label
                  }
                  prefix={input.prefix}
                  suffix={input.suffix}
                  hint={input.hint}
                  placeholder={input.placeholder}
                  value={values[input.id]}
                  error={errors[input.id]}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, [input.id]: e.target.value }))
                  }
                />
              ),
            )}
          </div>
        </CalculatorForm>
        <ResultPanel
          title={spec.title}
          result={result}
          error={error}
          inputs={share.inputs}
        />
      </div>
      {result?.note && <Notice>{result.note}</Notice>}
      {result?.breakdown && (
        <BreakdownBar
          title={result.breakdown.title}
          parts={result.breakdown.parts}
        />
      )}
      {result?.table && (
        <DataTable
          caption={result.table.caption}
          headers={result.table.headers}
          rows={result.table.rows}
        />
      )}
    </div>
  );
}
