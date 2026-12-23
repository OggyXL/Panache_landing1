"use client";

import { RotateCcw } from "lucide-react";
import type { FormEvent, ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface CalculatorFormProps {
  onCalculate: () => void;
  onReset: () => void;
  children: ReactNode;
  submitLabel?: string;
}

/**
 * Shared form shell: Calculate + Reset buttons and keyboard support
 * (Enter calculates, Escape resets).
 */
export function CalculatorForm({
  onCalculate,
  onReset,
  children,
  submitLabel = "Calculate",
}: CalculatorFormProps) {
  function submit(event: FormEvent) {
    event.preventDefault();
    onCalculate();
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      onReset={(e) => {
        e.preventDefault();
        onReset();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onReset();
        }
      }}
      className="flex flex-col gap-5"
    >
      {children}
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-medium text-primary-fg transition-colors hover:bg-primary-hover"
        >
          {submitLabel}
        </button>
        <Button type="reset" variant="secondary">
          <RotateCcw className="size-4" aria-hidden="true" />
          Reset
        </Button>
      </div>
      <p className="text-xs text-fg-muted">
        Tip: press{" "}
        <kbd className="rounded border border-border px-1">Enter</kbd> to
        calculate and{" "}
        <kbd className="rounded border border-border px-1">Esc</kbd> to reset.
      </p>
    </form>
  );
}
