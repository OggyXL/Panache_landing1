import { z } from "zod";

interface NumberFieldOptions {
  label: string;
  min?: number;
  max?: number;
  /** Disallow fractional values. */
  integer?: boolean;
}

/**
 * Zod schema for a numeric form field. Form inputs are strings, so this
 * rejects empty input explicitly instead of coercing "" to 0.
 */
export function numberField({ label, min, max, integer }: NumberFieldOptions) {
  let num = z.number({ error: `${label} must be a valid number` });
  if (integer) num = num.int({ error: `${label} must be a whole number` });
  if (min !== undefined)
    num = num.min(min, { error: `${label} must be at least ${min}` });
  if (max !== undefined)
    num = num.max(max, { error: `${label} must be at most ${max}` });

  return z
    .string()
    .trim()
    .min(1, { error: `${label} is required` })
    .transform((v) => Number(v.replace(/,/g, "")))
    .pipe(num);
}

/** Zod schema for an HTML date input value (YYYY-MM-DD). */
export function dateField(label: string) {
  return z
    .string()
    .trim()
    .min(1, { error: `${label} is required` })
    .regex(/^\d{4}-\d{2}-\d{2}$/, { error: `${label} must be a valid date` });
}

/** Flatten a ZodError into a `{ fieldName: firstMessage }` map for forms. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
