"use client";

import { Check, Copy, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { CalculationResult } from "@/calculators/types";
import { cn } from "@/lib/cn";

interface ResultPanelProps {
  title: string;
  result: CalculationResult | null;
  error?: string | null;
}

function resultText(title: string, result: CalculationResult) {
  return [title, ...result.rows.map((r) => `${r.label}: ${r.value}`)].join(
    "\n",
  );
}

export function ResultPanel({ title, result, error }: ResultPanelProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "shared">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function flash(next: "copied" | "shared") {
    setStatus(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2000);
  }

  async function copy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(resultText(title, result));
      flash("copied");
    } catch {
      // Clipboard permission denied; nothing else to do.
    }
  }

  async function share() {
    if (!result) return;
    const text = resultText(title, result);
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
        flash("shared");
      } else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        flash("copied");
      }
    } catch {
      // User dismissed the share sheet.
    }
  }

  return (
    <section
      aria-labelledby="result-heading"
      aria-live="polite"
      className={cn(
        "self-start rounded-2xl border p-5 sm:p-6",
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
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={copy}>
              {status === "copied" ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
              {status === "copied" ? "Copied" : "Copy"}
            </Button>
            <Button variant="secondary" size="sm" onClick={share}>
              <Share2 className="size-4" aria-hidden="true" />
              {status === "shared" ? "Shared" : "Share"}
            </Button>
          </div>
        )}
      </div>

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
                  "rounded-xl bg-surface p-4",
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
                {result.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </details>
          )}
        </>
      )}
    </section>
  );
}
