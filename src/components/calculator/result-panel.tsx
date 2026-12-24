"use client";

import {
  Check,
  Copy,
  Link2,
  Printer,
  Share2,
  Star,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { CalculationResult } from "@/calculators/types";
import { cn } from "@/lib/cn";
import {
  addEntry,
  findEntry,
  setStarred,
  shareHref,
  type Inputs,
} from "@/lib/history";
import { useLocalStore } from "@/lib/local-store";
import { copyText } from "@/lib/share";
import { printPage, useShortcut } from "@/lib/shortcuts";
import { historyStore } from "@/lib/user-data";
import { useCalculatorInfo } from "./calculator-context";

interface ResultPanelProps {
  title: string;
  result: CalculationResult | null;
  error?: string | null;
  /** The inputs that produced `result`; enables links, history and saving. */
  inputs?: Inputs | null;
}

type Status = "copied" | "link" | "shared" | "saved" | "unsaved" | "failed";

const MESSAGES: Record<Status, string> = {
  copied: "Result copied",
  link: "Link copied",
  shared: "Shared",
  saved: "Saved to your calculations",
  unsaved: "Removed from saved calculations",
  failed: "Your browser blocked that action",
};

function resultText(title: string, result: CalculationResult) {
  return [title, ...result.rows.map((r) => `${r.label}: ${r.value}`)].join(
    "\n",
  );
}

function summaryOf(result: CalculationResult) {
  const row = result.rows.find((r) => r.primary) ?? result.rows[0];
  return row ? `${row.label}: ${row.value}` : "";
}

function hasInputs(inputs: Inputs | null | undefined): inputs is Inputs {
  return !!inputs && Object.keys(inputs).length > 0;
}

export function ResultPanel({
  title,
  result,
  error,
  inputs,
}: ResultPanelProps) {
  const info = useCalculatorInfo();
  const history = useLocalStore(historyStore);
  const [status, setStatus] = useState<Status | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const savable = !!(info && result && hasInputs(inputs));
  const saved =
    savable && findEntry(history, info.slug, inputs)?.starred === true;
  const link =
    info && typeof window !== "undefined"
      ? new URL(shareHref(info.href, inputs), window.location.origin).href
      : null;

  useEffect(() => () => clearTimeout(timer.current), []);

  // Record each new result, except finance and health inputs, which are
  // only kept when the user presses Save.
  useEffect(() => {
    if (!info || info.sensitive || !result || !hasInputs(inputs)) return;
    historyStore.write((prev) =>
      addEntry(prev, {
        slug: info.slug,
        title: info.title,
        href: info.href,
        inputs,
        summary: summaryOf(result),
        createdAt: Date.now(),
      }),
    );
    // Each submit captures a new `inputs` object, so this runs once per
    // calculation, not when a live result (a countdown) refreshes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputs]);

  function flash(next: Status) {
    setStatus(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(null), 2500);
  }

  async function copy() {
    if (!result) return;
    flash((await copyText(resultText(title, result))) ? "copied" : "failed");
  }

  async function share() {
    if (!result) return;
    const url = link ?? window.location.href;
    const text = resultText(title, result);
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, text, url });
        flash("shared");
      } catch {
        // The user closed the share sheet.
      }
      return;
    }
    flash((await copyText(url)) ? "link" : "failed");
  }

  function toggleSaved() {
    if (!savable || !result) return;
    historyStore.write((prev) => {
      const entry = findEntry(prev, info.slug, inputs);
      if (entry) return setStarred(prev, entry.id, !entry.starred);
      return addEntry(prev, {
        slug: info.slug,
        title: info.title,
        href: info.href,
        inputs,
        summary: summaryOf(result),
        createdAt: Date.now(),
        starred: true,
      });
    });
    flash(saved ? "unsaved" : "saved");
  }

  useShortcut("copy-result", copy);
  useShortcut("share-result", share);
  useShortcut("save-result", toggleSaved);
  useShortcut("print-result", () => result && printPage());

  return (
    <section
      aria-labelledby="result-heading"
      className={cn(
        "self-start rounded-2xl border p-5 sm:p-6 print:border-border print:bg-transparent",
        result
          ? "border-primary/40 bg-primary-soft"
          : "border-dashed border-border bg-surface-muted",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="result-heading" className="text-lg font-semibold">
          Result
        </h2>
        {result && (
          <div className="flex flex-wrap gap-2 print:hidden">
            <Action
              icon={status === "copied" ? Check : Copy}
              label="Copy"
              hint="Copy result (C)"
              onClick={copy}
            />
            <Action
              icon={status === "link" ? Check : link ? Link2 : Share2}
              label="Share"
              hint="Copy a link to this calculation (L)"
              onClick={share}
            />
            {savable && (
              <Action
                icon={Star}
                label={saved ? "Saved" : "Save"}
                hint={
                  saved ? "Remove from saved (S)" : "Save this calculation (S)"
                }
                pressed={saved}
                onClick={toggleSaved}
              />
            )}
            <Action
              icon={Printer}
              label="PDF"
              hint="Print or save as PDF (P)"
              onClick={printPage}
            />
          </div>
        )}
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {status ? MESSAGES[status] : ""}
      </p>
      {status && (
        <p
          aria-hidden="true"
          className={cn(
            "mt-2 text-sm print:hidden",
            status === "failed" ? "text-danger" : "text-fg-muted",
          )}
        >
          {MESSAGES[status]}
        </p>
      )}

      <div aria-live="polite">
        {error ? (
          <p className="mt-4 text-sm text-danger" role="alert">
            {error}
          </p>
        ) : !result ? (
          <p className="mt-4 text-sm text-fg-muted">
            Fill in the fields and press Calculate.
          </p>
        ) : (
          <>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              {result.rows.map((row) => (
                <div
                  key={row.label}
                  className={cn(
                    "rounded-xl bg-surface p-4 print:border print:border-border",
                    row.primary && "sm:col-span-2",
                  )}
                >
                  <dt className="text-sm text-fg-muted">{row.label}</dt>
                  <dd
                    className={cn(
                      "mt-1 font-semibold tabular-nums",
                      row.primary
                        ? "text-2xl text-primary sm:text-3xl"
                        : "text-lg",
                    )}
                  >
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
            {result.steps && result.steps.length > 0 && (
              <details className="mt-4 rounded-xl bg-surface p-4" open>
                <summary className="cursor-pointer text-sm font-medium">
                  Calculation steps
                </summary>
                <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-fg-muted">
                  {result.steps.map((step, i) => (
                    // Steps are a fixed ordered list and may repeat a line.
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </details>
            )}
            {info?.sensitive && savable && !saved && (
              <p className="mt-4 text-xs text-fg-muted print:hidden">
                Finance and health inputs are not saved to your history unless
                you press Save.
              </p>
            )}
            {link && (
              <p className="mt-4 hidden text-xs break-all text-fg-muted print:block">
                Reopen this calculation: {link}
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function Action({
  icon: Icon,
  label,
  hint,
  pressed,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  hint: string;
  pressed?: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      variant="secondary"
      size="sm"
      title={hint}
      aria-pressed={pressed}
      className="max-sm:w-9 max-sm:px-0"
      onClick={onClick}
    >
      <Icon
        className={cn("size-4", pressed && "fill-current text-primary")}
        aria-hidden="true"
      />
      {/* Icon-only on phones, where four labelled buttons would wrap. */}
      <span className="max-sm:sr-only">{label}</span>
    </Button>
  );
}
