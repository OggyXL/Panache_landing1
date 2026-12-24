"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { BreakdownBar } from "@/components/calculator/breakdown-bar";
import { CalculatorForm } from "@/components/calculator/calculator-form";
import { DataTable } from "@/components/calculator/data-table";
import { NumberField } from "@/components/calculator/number-field";
import { ResultPanel } from "@/components/calculator/result-panel";
import { useShareable } from "@/components/calculator/use-shareable";
import { Field, Input, Select } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Textarea } from "@/components/ui/textarea";
import { todayCalendarDate } from "@/lib/calendar";
import { isDateTime, parseInputs } from "./schema";
import {
  FieldError,
  type ComputeContext,
  type FormulaMode,
  type FormulaResult,
  type FormulaSpec,
  type InputSpec,
} from "./types";

/** Uniform [0, 1) from the browser's cryptographic random source. */
function cryptoRandom() {
  return crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
}

function browserContext(): ComputeContext {
  const now = new Date();
  return { now, today: todayCalendarDate(now), random: cryptoRandom };
}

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
      setResult(mode.compute(parsed.numbers, parsed.choices, browserContext()));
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

  // Live specs (countdowns) recompute the submitted inputs every second.
  const tick = useEffectEvent(() => {
    const parsed = parseInputs(mode.inputs, share.inputs ?? {});
    if (!parsed.ok) return;
    try {
      setResult(mode.compute(parsed.numbers, parsed.choices, browserContext()));
    } catch {
      // Keep the last good result; the next submit reports errors.
    }
  });
  const ticking = Boolean(spec.live && result);
  useEffect(() => {
    if (!ticking) return;
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [ticking]);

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
            {mode.inputs.map((input) => (
              <FormulaField
                key={input.id}
                input={input}
                value={values[input.id] ?? ""}
                error={errors[input.id]}
                onChange={(value) =>
                  setValues((v) => ({ ...v, [input.id]: value }))
                }
              />
            ))}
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

/** One input of a formula calculator, by kind. */
function FormulaField({
  input,
  value,
  error,
  onChange,
}: {
  input: InputSpec;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  if (input.kind === "select")
    return (
      <Field id={input.id} label={input.label} hint={input.hint}>
        <Select
          id={input.id}
          hint={input.hint}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {input.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </Field>
    );

  const label = input.optional ? `${input.label} (optional)` : input.label;

  if (input.kind === "text") {
    const common = {
      id: input.id,
      hint: input.hint,
      error,
      value,
      placeholder: input.placeholder,
      maxLength: input.maxLength,
      spellCheck: input.code ? false : undefined,
      autoCapitalize: input.code ? "off" : undefined,
      autoComplete: "off",
    };
    return (
      <Field
        id={input.id}
        label={label}
        hint={input.hint}
        error={error}
        className={input.multiline ? "sm:col-span-2" : undefined}
      >
        {input.multiline ? (
          <Textarea
            {...common}
            className={input.code ? undefined : "font-sans"}
            onChange={(e) => onChange(e.target.value)}
          />
        ) : (
          <Input
            {...common}
            className={input.code ? "font-mono" : undefined}
            onChange={(e) => onChange(e.target.value)}
          />
        )}
      </Field>
    );
  }

  if (isDateTime(input))
    return (
      <Field id={input.id} label={label} hint={input.hint} error={error}>
        <Input
          id={input.id}
          type={input.kind === "datetime" ? "datetime-local" : input.kind}
          hint={input.hint}
          error={error}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </Field>
    );

  return (
    <NumberField
      id={input.id}
      label={label}
      prefix={input.prefix}
      suffix={input.suffix}
      hint={input.hint}
      placeholder={input.placeholder}
      value={value}
      error={error}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
