"use client";

import { useState, type ChangeEvent } from "react";
import type { z } from "zod";
import { fieldErrors } from "@/lib/validation";

/**
 * Shared state for a validate-then-calculate form: string inputs, per-field
 * errors and an arbitrary result value.
 */
export function useCalculatorForm<V extends Record<string, string>, R>(
  initial: V,
) {
  const [values, setValues] = useState<V>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<R | null>(null);
  const [error, setError] = useState<string | null>(null);

  /** onChange handler for an input bound to `key`. */
  const bind = (key: keyof V) => ({
    value: values[key],
    error: errors[key as string],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setValues((v) => ({ ...v, [key]: event.target.value })),
  });

  /** Parse with a schema; on failure record field errors and clear the result. */
  function parse<S extends z.ZodType>(schema: S): z.output<S> | null {
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      setResult(null);
      setError(null);
      return null;
    }
    setErrors({});
    return parsed.data;
  }

  /** Run a calculation, turning thrown errors into a form-level message. */
  function run(compute: () => R) {
    try {
      setResult(compute());
      setError(null);
    } catch (e) {
      setResult(null);
      setError(e instanceof Error ? e.message : "Unable to calculate");
    }
  }

  function reset(next: V = initial) {
    setValues(next);
    setErrors({});
    setResult(null);
    setError(null);
  }

  /** Clear any shown result, e.g. when a mode toggle changes. */
  function clearResult() {
    setResult(null);
    setError(null);
    setErrors({});
  }

  return {
    values,
    setValues,
    errors,
    setErrors,
    result,
    error,
    bind,
    parse,
    run,
    reset,
    clearResult,
  };
}
