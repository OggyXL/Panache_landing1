"use client";

import {
  ArrowLeftRight,
  Check,
  Copy,
  History,
  Link2,
  Trash2,
  X,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useCalculatorInfo } from "@/components/calculator/calculator-context";
import { oneOf, useShareable } from "@/components/calculator/use-shareable";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import {
  createLocalStore,
  isArrayOf,
  useLocalStore,
  type LocalStore,
} from "@/lib/local-store";
import { shareHref } from "@/lib/history";
import { copyText } from "@/lib/share";
import { useShortcut } from "@/lib/shortcuts";
import {
  convert,
  formulaFor,
  getQuantity,
  getUnit,
  validateValue,
  type QuantityId,
} from "./units";

interface HistoryEntry {
  id: string;
  value: number;
  from: string;
  to: string;
  result: number;
}

const stores = new Map<QuantityId, LocalStore<HistoryEntry[]>>();
function historyStoreFor(id: QuantityId) {
  let store = stores.get(id);
  if (!store) {
    store = createLocalStore(
      `qalviro:converter-history:${id}`,
      [],
      isArrayOf<HistoryEntry>("id", "value", "from", "to", "result"),
    );
    stores.set(id, store);
  }
  return store;
}

const PRECISIONS = [
  { value: "auto", label: "Automatic" },
  { value: "0", label: "0 decimals" },
  { value: "2", label: "2 decimals" },
  { value: "4", label: "4 decimals" },
  { value: "6", label: "6 decimals" },
  { value: "8", label: "8 decimals" },
];

function formatValue(x: number, precision: string): string {
  if (precision === "auto") {
    const abs = Math.abs(x);
    if (x !== 0 && (abs >= 1e15 || abs < 1e-6)) {
      return x.toExponential(6).replace(/\.?0+e/, "e");
    }
    return x.toLocaleString("en-IN", { maximumFractionDigits: 8 });
  }
  const digits = Number(precision);
  return x.toLocaleString("en-IN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export default function UnitConverterForm({
  quantityId,
}: {
  quantityId: QuantityId;
}) {
  const quantity = getQuantity(quantityId);
  const store = historyStoreFor(quantityId);
  const history = useLocalStore(store);
  const [raw, setRaw] = useState("1");
  const [from, setFrom] = useState(quantity.defaultFrom);
  const [to, setTo] = useState(quantity.defaultTo);
  const [precision, setPrecision] = useState("auto");
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const info = useCalculatorInfo();
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const fromUnit = getUnit(quantity, from);
  const toUnit = getUnit(quantity, to);

  const { value, error } = useMemo(() => {
    const trimmed = raw.trim().replace(/,/g, "");
    if (trimmed === "") return { value: null, error: null };
    const n = Number(trimmed);
    if (!Number.isFinite(n))
      return { value: null, error: "Enter a valid number" };
    const problem = validateValue(quantity, fromUnit, n);
    return problem
      ? { value: null, error: problem }
      : { value: n, error: null };
  }, [raw, quantity, fromUnit]);

  const result = value === null ? null : convert(quantity, from, to, value);

  /** Record the conversion once the user pauses, skipping duplicates. */
  function scheduleSave(
    nextValue: number | null,
    nextFrom: string,
    nextTo: string,
  ) {
    clearTimeout(saveTimer.current);
    if (nextValue === null || nextFrom === nextTo) return;
    saveTimer.current = setTimeout(() => {
      const res = convert(quantity, nextFrom, nextTo, nextValue);
      store.write((prev) => {
        const top = prev[0];
        if (
          top &&
          top.value === nextValue &&
          top.from === nextFrom &&
          top.to === nextTo
        )
          return prev;
        return [
          {
            id: `${Date.now()}`,
            value: nextValue,
            from: nextFrom,
            to: nextTo,
            result: res,
          },
          ...prev,
        ].slice(0, 10);
      });
    }, 1500);
  }

  function parse(text: string): number | null {
    const n = Number(text.trim().replace(/,/g, ""));
    return text.trim() !== "" &&
      Number.isFinite(n) &&
      !validateValue(quantity, fromUnit, n)
      ? n
      : null;
  }

  function swap() {
    setFrom(to);
    setTo(from);
    // Carry the converted value across so the swap reads naturally.
    if (result !== null && validateValue(quantity, toUnit, result) === null) {
      setRaw(String(result));
    }
  }

  async function copyResult() {
    if (result === null) return;
    const text = `${formatValue(value!, "auto")} ${fromUnit.symbol} = ${formatValue(result, precision)} ${toUnit.symbol}`;
    if (await copyText(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  }

  // Conversions are live, so a link only needs to restore the fields.
  const unitIds = quantity.units.map((u) => u.id);
  useShareable({
    capture: () => ({}),
    restore: (inputs) => {
      const f = oneOf(inputs.from, unitIds);
      const t = oneOf(inputs.to, unitIds);
      const p = oneOf(
        inputs.precision,
        PRECISIONS.map((x) => x.value),
      );
      if (inputs.value !== undefined) setRaw(inputs.value);
      if (f) setFrom(f);
      if (t) setTo(t);
      if (p) setPrecision(p);
      return false;
    },
    calculate: () => undefined,
  });

  async function copyLink() {
    if (!info) return;
    const inputs = { value: raw.trim(), from, to };
    const href = shareHref(
      info.href,
      precision === "auto" ? inputs : { ...inputs, precision },
    );
    if (await copyText(new URL(href, window.location.origin).href)) {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1500);
    }
  }

  useShortcut("copy-result", copyResult);
  useShortcut("share-result", copyLink);

  const unitOptions = quantity.units.map((u) => (
    <option key={u.id} value={u.id}>
      {u.name} ({u.symbol})
    </option>
  ));

  return (
    <div className="flex flex-col gap-6">
      <div className="grid items-end gap-4 md:grid-cols-[1fr_auto_1fr]">
        <div className="flex flex-col gap-3">
          <Field id="value" label="Value" error={error ?? undefined}>
            <Input
              id="value"
              inputMode="decimal"
              autoComplete="off"
              value={raw}
              error={error ?? undefined}
              onChange={(e) => {
                setRaw(e.target.value);
                scheduleSave(parse(e.target.value), from, to);
              }}
              className="text-lg"
            />
          </Field>
          <Field id="from" label="From">
            <Select
              id="from"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                scheduleSave(value, e.target.value, to);
              }}
            >
              {unitOptions}
            </Select>
          </Field>
        </div>

        <button
          type="button"
          onClick={swap}
          aria-label="Swap units"
          title="Swap units"
          className="mx-auto mb-0.5 inline-flex size-11 rotate-90 items-center justify-center rounded-full border border-border bg-surface text-fg-muted transition-colors hover:border-primary/50 hover:text-primary md:rotate-0"
        >
          <ArrowLeftRight className="size-5" aria-hidden="true" />
        </button>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium" id="result-label">
              Result
            </span>
            <output
              aria-labelledby="result-label"
              aria-live="polite"
              className="flex h-11 items-center justify-between gap-2 rounded-lg border border-primary/40 bg-primary-soft px-3 text-lg font-semibold text-primary tabular-nums"
            >
              <span className="truncate">
                {result === null ? "—" : formatValue(result, precision)}
              </span>
              <button
                type="button"
                onClick={copyResult}
                aria-label="Copy result"
                disabled={result === null}
                className="shrink-0 rounded p-1 text-fg-muted hover:text-fg disabled:opacity-40"
              >
                {copied ? (
                  <Check className="size-4" aria-hidden="true" />
                ) : (
                  <Copy className="size-4" aria-hidden="true" />
                )}
              </button>
            </output>
          </div>
          <Field id="to" label="To">
            <Select
              id="to"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                scheduleSave(value, from, e.target.value);
              }}
            >
              {unitOptions}
            </Select>
          </Field>
        </div>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl bg-surface-muted p-4">
        <div>
          <p className="text-sm text-fg-muted">Formula</p>
          <p className="mt-1 font-mono text-sm">
            {formulaFor(quantity, from, to)}
          </p>
          {value !== null && result !== null && (
            <p className="mt-1 text-sm">
              {formatValue(value, "auto")} {fromUnit.symbol} ={" "}
              <strong>{formatValue(result, precision)}</strong> {toUnit.symbol}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={copyLink}
            title="Copy a link to this conversion (L)"
            className="h-11"
          >
            {linkCopied ? (
              <Check className="size-4" aria-hidden="true" />
            ) : (
              <Link2 className="size-4" aria-hidden="true" />
            )}
            {linkCopied ? "Link copied" : "Copy link"}
          </Button>
          <Field id="precision" label="Precision" className="w-40">
            <Select
              id="precision"
              value={precision}
              onChange={(e) => setPrecision(e.target.value)}
            >
              {PRECISIONS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </div>

      {quantity.note && (
        <p className="text-sm text-fg-muted">{quantity.note}</p>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section aria-labelledby="all-units-heading">
          <h2 id="all-units-heading" className="font-semibold">
            {value === null
              ? "All units"
              : `${formatValue(value, "auto")} ${fromUnit.symbol} in all units`}
          </h2>
          <table className="mt-3 w-full text-sm">
            <tbody className="divide-y divide-border">
              {quantity.units.map((u) => {
                const converted =
                  value === null ? null : convert(quantity, from, u.id, value);
                return (
                  <tr
                    key={u.id}
                    className={cn(u.id === to && "bg-primary-soft")}
                  >
                    <th
                      scope="row"
                      className="py-2 pr-3 text-left font-normal text-fg-muted"
                    >
                      {u.name}
                    </th>
                    <td className="py-2 text-right font-medium tabular-nums">
                      {converted === null
                        ? "—"
                        : `${formatValue(converted, precision)} ${u.symbol}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        <aside
          aria-labelledby="conv-history-heading"
          className="rounded-2xl border border-border bg-surface p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="conv-history-heading"
              className="flex items-center gap-2 font-semibold"
            >
              <History className="size-4" aria-hidden="true" />
              Recent conversions
            </h2>
            {history.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => store.write([])}>
                <Trash2 className="size-4" aria-hidden="true" />
                Clear
              </Button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="mt-3 text-sm text-fg-muted">
              Conversions are saved here, only on this device.
            </p>
          ) : (
            <ul className="mt-3 flex flex-col gap-1">
              {history.map((h) => {
                const f = quantity.units.find((u) => u.id === h.from);
                const t = quantity.units.find((u) => u.id === h.to);
                if (!f || !t) return null;
                return (
                  <li key={h.id} className="group flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setRaw(String(h.value));
                        setFrom(h.from);
                        setTo(h.to);
                      }}
                      className="min-w-0 flex-1 truncate rounded-lg px-2 py-1.5 text-left text-sm hover:bg-surface-muted"
                    >
                      {formatValue(h.value, "auto")} {f.symbol} ={" "}
                      <strong>{formatValue(h.result, "auto")}</strong>{" "}
                      {t.symbol}
                    </button>
                    <button
                      type="button"
                      aria-label="Delete from history"
                      onClick={() =>
                        store.write((prev) => prev.filter((x) => x.id !== h.id))
                      }
                      className="rounded p-1 text-fg-muted opacity-60 group-hover:opacity-100 hover:text-danger focus-visible:opacity-100"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
