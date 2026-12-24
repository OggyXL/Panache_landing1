"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { CalculatorForm } from "@/components/calculator/calculator-form";
import { ResultPanel } from "@/components/calculator/result-panel";
import { oneOf, useShareable } from "@/components/calculator/use-shareable";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { num } from "../formula/format";
import type { CalculationResult } from "../types";
import { getScale, GRADE_SCALES, gradeFor, weightedAverage } from "./logic";

export type RowsKind = "gpa" | "cgpa" | "weighted" | "marks";

interface Row {
  key: number;
  name: string;
  a: string;
  b: string;
}

const config: Record<
  RowsKind,
  {
    title: string;
    item: string;
    a: string;
    b: string;
    bOptional?: boolean;
    rows: number;
  }
> = {
  gpa: {
    title: "GPA Calculator",
    item: "Course",
    a: "Grade",
    b: "Credits",
    rows: 4,
  },
  cgpa: {
    title: "CGPA Calculator",
    item: "Semester",
    a: "SGPA / GPA",
    b: "Credits",
    bOptional: true,
    rows: 4,
  },
  weighted: {
    title: "Weighted Average",
    item: "Item",
    a: "Value / score",
    b: "Weight",
    rows: 3,
  },
  marks: {
    title: "Marks Percentage",
    item: "Subject",
    a: "Marks obtained",
    b: "Maximum marks",
    rows: 5,
  },
};

// Keys are numbered within each form (never from a module-wide counter), so
// the server and the browser render the same ids and hydration matches.
const blank = (kind: RowsKind, i: number, key = i + 1): Row => ({
  key,
  name: `${config[kind].item} ${i + 1}`,
  a: "",
  b: kind === "marks" ? "100" : "",
});

const MAX_ROWS = 50;

/** Rows in a share link: a JSON list of [name, a, b]. */
function encodeRows(rows: Row[]) {
  return JSON.stringify(
    rows
      .filter((r) => r.a.trim() !== "" || r.b.trim() !== "")
      .map((r) => [r.name, r.a, r.b]),
  );
}

function decodeRows(text: string | undefined): Row[] | null {
  if (!text) return null;
  try {
    const list: unknown = JSON.parse(text);
    if (!Array.isArray(list) || list.length === 0) return null;
    const rows = list
      .slice(0, MAX_ROWS)
      .filter(
        (item): item is [string, string, string] =>
          Array.isArray(item) &&
          item.length === 3 &&
          item.every((v) => typeof v === "string"),
      )
      .map(([name, a, b], i) => ({ key: i + 1, name, a, b }));
    return rows.length > 0 ? rows : null;
  } catch {
    return null;
  }
}

function parse(value: string) {
  const v = value.trim().replace(/,/g, "");
  return v === "" || !/^[-+]?(\d+\.?\d*|\.\d+)$/.test(v) ? NaN : Number(v);
}

export default function RowsForm({ kind }: { kind: RowsKind }) {
  const cfg = config[kind];
  const [rows, setRows] = useState<Row[]>(() =>
    Array.from({ length: cfg.rows }, (_, i) => blank(kind, i)),
  );
  const [scaleId, setScaleId] = useState("10-point");
  const [mode, setMode] = useState<"letter" | "points">("letter");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const scale = getScale(scaleId);
  const letterMode = kind === "gpa" && mode === "letter";

  function update(key: number, patch: Partial<Row>) {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function reset() {
    setRows(Array.from({ length: cfg.rows }, (_, i) => blank(kind, i)));
    setErrors({});
    setResult(null);
    setError(null);
  }

  function calculate() {
    const errs: Record<string, string> = {};
    // Rows where everything is empty are ignored.
    const used = rows.filter(
      (r) =>
        r.a.trim() !== "" ||
        (r.b.trim() !== "" && !(kind === "marks" && r.b === "100")),
    );
    const items: {
      name: string;
      value: number;
      weight: number;
      max?: number;
    }[] = [];
    for (const r of used) {
      const a = letterMode
        ? (scale.grades.find((g) => g.letter === r.a)?.points ?? NaN)
        : parse(r.a);
      const bRaw = r.b.trim();
      const b = bRaw === "" && cfg.bOptional ? NaN : parse(r.b);
      if (r.a.trim() === "" || !Number.isFinite(a))
        errs[`a-${r.key}`] = `Enter ${cfg.a.toLowerCase()}`;
      else if (a < 0) errs[`a-${r.key}`] = "Cannot be negative";
      else if (
        (kind === "cgpa" || (kind === "gpa" && !letterMode)) &&
        a > scale.max
      )
        errs[`a-${r.key}`] = `Must be at most ${scale.max}`;
      if (!(bRaw === "" && cfg.bOptional)) {
        if (!Number.isFinite(b))
          errs[`b-${r.key}`] = `Enter ${cfg.b.toLowerCase()}`;
        else if (kind === "weighted" ? b < 0 : b <= 0)
          errs[`b-${r.key}`] =
            kind === "weighted"
              ? "Cannot be negative"
              : "Must be greater than 0";
        else if (kind === "marks" && a > b)
          errs[`a-${r.key}`] = "Cannot exceed maximum marks";
      }
      items.push({ name: r.name || cfg.item, value: a, weight: b });
    }
    if (used.length === 0) errs.form = "Fill in at least one row";
    if (kind === "cgpa") {
      const withCredits = used.filter((r) => r.b.trim() !== "").length;
      if (withCredits > 0 && withCredits < used.length)
        errs.form =
          "Enter credits for every semester, or leave all credits empty for a simple average";
    }
    setErrors(errs);
    if (Object.keys(errs).length) {
      setResult(null);
      setError(errs.form ?? null);
      return;
    }
    setError(null);

    if (kind === "marks") {
      const obtained = items.reduce((s, i) => s + i.value, 0);
      const max = items.reduce((s, i) => s + i.weight, 0);
      const pct = (obtained / max) * 100;
      setResult({
        rows: [
          { label: "Percentage", value: `${num(pct, 2)}%`, primary: true },
          { label: "Total marks", value: `${num(obtained)} / ${num(max)}` },
          {
            label: "Grade (10-point scale)",
            value: gradeFor(pct, getScale("10-point")).letter,
          },
          ...items.map((i) => ({
            label: i.name,
            value: `${num(i.value)} / ${num(i.weight)} (${num((i.value / i.weight) * 100, 1)}%)`,
          })),
        ],
        steps: [
          `Percentage = total obtained ÷ total maximum × 100 = ${num(obtained)} ÷ ${num(max)} × 100 = ${num(pct, 2)}%`,
        ],
      });
      return;
    }

    const simple =
      kind === "cgpa" && items.every((i) => Number.isNaN(i.weight));
    const r = weightedAverage(
      items.map((i) => ({ value: i.value, weight: simple ? 1 : i.weight })),
    );
    const label =
      kind === "gpa" ? "GPA" : kind === "cgpa" ? "CGPA" : "Weighted average";
    const decimals = kind === "weighted" ? 4 : 2;
    setResult({
      rows: [
        { label, value: num(r.average, decimals), primary: true },
        ...(kind === "gpa" || kind === "cgpa"
          ? [{ label: "Scale", value: `out of ${scale.max}` }]
          : []),
        {
          label: simple
            ? "Semesters"
            : kind === "weighted"
              ? "Total weight"
              : "Total credits",
          value: num(simple ? items.length : r.totalWeight),
        },
        ...(kind !== "weighted" && !simple
          ? [{ label: "Total grade points", value: num(r.weighted, 2) }]
          : []),
      ],
      steps: simple
        ? [
            `CGPA = sum of SGPAs ÷ number of semesters = ${num(r.weighted, 2)} ÷ ${items.length} = ${num(r.average, 2)}`,
          ]
        : [
            `${kind === "weighted" ? "Σ(value × weight)" : "Σ(credits × grade points)"} = ${items
              .map((i) => `${num(i.weight)} × ${num(i.value)}`)
              .slice(0, 8)
              .join(
                " + ",
              )}${items.length > 8 ? " + …" : ""} = ${num(r.weighted, 4)}`,
            `${label} = ${num(r.weighted, 4)} ÷ ${num(r.totalWeight)} = ${num(r.average, decimals)}`,
          ],
    });
  }

  const share = useShareable({
    capture: () => ({
      rows: encodeRows(rows),
      ...(kind === "gpa" || kind === "cgpa" ? { scale: scaleId } : {}),
      ...(kind === "gpa" ? { mode } : {}),
    }),
    restore: (inputs) => {
      const restored = decodeRows(inputs.rows);
      if (!restored) return false;
      setRows(restored);
      const scale = oneOf(
        inputs.scale,
        GRADE_SCALES.map((g) => g.id),
      );
      if (scale) setScaleId(scale);
      const m = oneOf(inputs.mode, ["letter", "points"] as const);
      if (m) setMode(m);
      return true;
    },
    calculate,
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <CalculatorForm onCalculate={share.submit} onReset={reset}>
        {(kind === "gpa" || kind === "cgpa") && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="scale" label="Grading scale">
              <Select
                id="scale"
                value={scaleId}
                onChange={(e) => {
                  setScaleId(e.target.value);
                  setResult(null);
                  setRows((rs) => rs.map((r) => ({ ...r, a: "" })));
                }}
              >
                {GRADE_SCALES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </Field>
            {kind === "gpa" && (
              <Field id="entry" label="Enter grades as">
                <Select
                  id="entry"
                  value={mode}
                  onChange={(e) => {
                    setMode(e.target.value as "letter" | "points");
                    setRows((rs) => rs.map((r) => ({ ...r, a: "" })));
                  }}
                >
                  <option value="letter">Letter grades</option>
                  <option value="points">Grade points (custom scale)</option>
                </Select>
              </Field>
            )}
          </div>
        )}
        <fieldset>
          <legend className="text-sm font-medium">{cfg.item}s</legend>
          <ul className="mt-2 flex flex-col gap-3">
            {rows.map((r, i) => (
              <li
                key={r.key}
                className="grid grid-cols-[1fr_1fr_auto] items-start gap-2 border-b border-border/60 pb-3 last:border-0 sm:grid-cols-[1fr_6.5rem_5.5rem_auto] sm:border-0 sm:pb-0"
              >
                <Input
                  className="col-span-3 sm:col-span-1"
                  id={`name-${r.key}`}
                  aria-label={`${cfg.item} ${i + 1} name`}
                  value={r.name}
                  onChange={(e) => update(r.key, { name: e.target.value })}
                />
                {letterMode ? (
                  <Select
                    id={`a-${r.key}`}
                    aria-label={`${cfg.item} ${i + 1} ${cfg.a}`}
                    error={errors[`a-${r.key}`]}
                    value={r.a}
                    onChange={(e) => update(r.key, { a: e.target.value })}
                  >
                    <option value="">Grade</option>
                    {scale.grades.map((g) => (
                      <option key={g.letter} value={g.letter}>
                        {g.letter} ({g.points})
                      </option>
                    ))}
                  </Select>
                ) : (
                  <Input
                    id={`a-${r.key}`}
                    aria-label={`${cfg.item} ${i + 1} ${cfg.a}`}
                    inputMode="decimal"
                    placeholder={cfg.a}
                    error={errors[`a-${r.key}`]}
                    value={r.a}
                    onChange={(e) => update(r.key, { a: e.target.value })}
                  />
                )}
                <Input
                  id={`b-${r.key}`}
                  aria-label={`${cfg.item} ${i + 1} ${cfg.b}`}
                  inputMode="decimal"
                  placeholder={cfg.bOptional ? `${cfg.b}?` : cfg.b}
                  error={errors[`b-${r.key}`]}
                  value={r.b}
                  onChange={(e) => update(r.key, { b: e.target.value })}
                />
                <button
                  type="button"
                  aria-label={`Remove ${r.name || `${cfg.item} ${i + 1}`}`}
                  disabled={rows.length === 1}
                  onClick={() =>
                    setRows((rs) => rs.filter((x) => x.key !== r.key))
                  }
                  className="flex size-11 items-center justify-center rounded-lg text-fg-muted hover:bg-surface-muted hover:text-danger disabled:opacity-40"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
                {(errors[`a-${r.key}`] || errors[`b-${r.key}`]) && (
                  <p className="col-span-full text-sm text-danger" role="alert">
                    {errors[`a-${r.key}`] ?? errors[`b-${r.key}`]}
                  </p>
                )}
              </li>
            ))}
          </ul>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-3"
            disabled={rows.length >= 50}
            onClick={() =>
              setRows((rs) => [
                ...rs,
                blank(
                  kind,
                  rs.length,
                  Math.max(0, ...rs.map((r) => r.key)) + 1,
                ),
              ])
            }
          >
            <Plus className="size-4" aria-hidden="true" />
            Add {cfg.item.toLowerCase()}
          </Button>
          {kind === "cgpa" && (
            <p className="mt-2 text-sm text-fg-muted">
              Leave credits empty to take a simple average of semester GPAs.
            </p>
          )}
        </fieldset>
      </CalculatorForm>
      <ResultPanel
        title={cfg.title}
        result={result}
        error={error}
        inputs={share.inputs}
      />
    </div>
  );
}
