import { z } from "zod";
import { parseISODate } from "@/lib/calendar";
import type {
  Choices,
  DateTimeInput,
  InputSpec,
  NumberInput,
  Numbers,
} from "./types";

const fmt = (n: number) => new Intl.NumberFormat("en-IN").format(n);
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATETIME = /^(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):[0-5]\d$/;

export const isDateTime = (input: InputSpec): input is DateTimeInput =>
  input.kind === "date" || input.kind === "time" || input.kind === "datetime";

function validDateTime(kind: DateTimeInput["kind"], value: string) {
  if (kind === "date") return parseISODate(value) !== null;
  if (kind === "time") return TIME.test(value);
  const match = DATETIME.exec(value);
  return match !== null && parseISODate(match[1]) !== null;
}

const KIND_NAMES = { date: "date", time: "time", datetime: "date and time" };

function numberError(input: NumberInput, value: string): string | number {
  const { label } = input;
  const parsed = z.coerce.number().safeParse(value.replace(/,/g, ""));
  const n = parsed.success ? parsed.data : NaN;
  if (!Number.isFinite(n) || !/^[-+]?[\d.,]+(e[-+]?\d+)?$/i.test(value))
    return `${label} must be a valid number`;
  if (input.integer && !Number.isInteger(n))
    return `${label} must be a whole number`;
  if (input.min !== undefined && input.exclusiveMin && n <= input.min)
    return `${label} must be greater than ${fmt(input.min)}`;
  if (input.min !== undefined && n < input.min)
    return `${label} must be at least ${fmt(input.min)}`;
  if (input.max !== undefined && n > input.max)
    return `${label} must be at most ${fmt(input.max)}`;
  return n;
}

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
    const untrimmed = raw[input.id] ?? "";
    const value = untrimmed.trim();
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
    if (input.kind === "text") {
      if (input.maxLength && value.length > input.maxLength)
        errors[input.id] =
          `${label} must be at most ${fmt(input.maxLength)} characters`;
      // Inner whitespace is kept (lists, matrices); only the ends are trimmed.
      else choices[input.id] = input.keepWhitespace ? untrimmed : value;
    } else if (isDateTime(input)) {
      if (validDateTime(input.kind, value)) choices[input.id] = value;
      else
        errors[input.id] = `${label} must be a valid ${KIND_NAMES[input.kind]}`;
    } else {
      const result = numberError(input, value);
      if (typeof result === "number") numbers[input.id] = result;
      else errors[input.id] = result;
    }
  }
  return Object.keys(errors).length
    ? { ok: false, errors }
    : { ok: true, numbers, choices };
}
