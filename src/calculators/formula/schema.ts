import { z } from "zod";
import type { Choices, InputSpec, Numbers } from "./types";

const fmt = (n: number) => new Intl.NumberFormat("en-IN").format(n);

/** Validate raw string values against input specs. */
export function parseInputs(
  inputs: InputSpec[],
  raw: Record<string, string>,
):
  | { ok: true; numbers: Numbers; choices: Choices }
  | { ok: false; errors: Record<string, string> } {
  const numbers: Numbers = {};
  const choices: Choices = {};
  const errors: Record<string, string> = {};

  for (const input of inputs) {
    const value = (raw[input.id] ?? "").trim();
    if (input.kind === "select") {
      const allowed = input.options.some((o) => o.value === value);
      choices[input.id] = allowed ? value : input.default;
      continue;
    }
    const { label } = input;
    if (value === "") {
      if (!input.optional) errors[input.id] = `${label} is required`;
      continue;
    }
    const parsed = z.coerce.number().safeParse(value.replace(/,/g, ""));
    const n = parsed.success ? parsed.data : NaN;
    if (!Number.isFinite(n) || !/^[-+]?[\d.,]+(e[-+]?\d+)?$/i.test(value)) {
      errors[input.id] = `${label} must be a valid number`;
    } else if (input.integer && !Number.isInteger(n)) {
      errors[input.id] = `${label} must be a whole number`;
    } else if (
      input.min !== undefined &&
      input.exclusiveMin &&
      n <= input.min
    ) {
      errors[input.id] = `${label} must be greater than ${fmt(input.min)}`;
    } else if (input.min !== undefined && n < input.min) {
      errors[input.id] = `${label} must be at least ${fmt(input.min)}`;
    } else if (input.max !== undefined && n > input.max) {
      errors[input.id] = `${label} must be at most ${fmt(input.max)}`;
    } else {
      numbers[input.id] = n;
    }
  }
  return Object.keys(errors).length
    ? { ok: false, errors }
    : { ok: true, numbers, choices };
}
