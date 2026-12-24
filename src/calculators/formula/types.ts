import type { BreakdownPart } from "@/components/calculator/breakdown-bar";
import type { CalendarDate } from "@/lib/calendar";
import type { CalculationResult } from "../types";

/** Parsed numeric inputs, keyed by input id. Optional empty inputs are absent. */
export type Numbers = Record<string, number>;
/**
 * String inputs, keyed by input id: select choices, text, and validated
 * dates ("YYYY-MM-DD"), times ("HH:MM") and date-times ("YYYY-MM-DDTHH:MM").
 * Optional empty inputs are absent.
 */
export type Choices = Record<string, string>;

/**
 * Things a calculation may depend on besides its inputs. The form passes
 * the real clock and a crypto-backed random source; tests pass fixed ones,
 * so compute functions stay deterministic and testable.
 */
export interface ComputeContext {
  now: Date;
  /** Today's date in the user's time zone. */
  today: CalendarDate;
  /** Uniform random number in [0, 1). */
  random: () => number;
}

interface BaseInput {
  id: string;
  label: string;
  hint?: string;
}

export interface NumberInput extends BaseInput {
  kind?: "number";
  prefix?: string;
  suffix?: string;
  placeholder?: string;
  default?: string;
  min?: number;
  max?: number;
  /** Require value > min instead of ≥ min. */
  exclusiveMin?: boolean;
  integer?: boolean;
  /** May be left empty. */
  optional?: boolean;
}

export interface SelectInput extends BaseInput {
  kind: "select";
  options: { value: string; label: string }[];
  default: string;
}

export interface TextInput extends BaseInput {
  kind: "text";
  placeholder?: string;
  default?: string;
  optional?: boolean;
  /** Several lines (lists, matrices, text). */
  multiline?: boolean;
  /** Monospace, no spell-check: codes, binary, matrices. */
  code?: boolean;
  maxLength?: number;
  /** Keep leading and trailing spaces (e.g. text to ASCII codes). */
  keepWhitespace?: boolean;
}

/** Date ("YYYY-MM-DD"), time ("HH:MM") or local date-time. */
export interface DateTimeInput extends BaseInput {
  kind: "date" | "time" | "datetime";
  default?: string;
  optional?: boolean;
}

export type InputSpec = NumberInput | SelectInput | TextInput | DateTimeInput;

export interface FormulaTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface FormulaResult extends CalculationResult {
  table?: FormulaTable;
  breakdown?: { title: string; parts: BreakdownPart[] };
  /** Short explanatory note shown under the result. */
  note?: string;
}

export interface FormulaMode {
  id: string;
  label: string;
  inputs: InputSpec[];
  compute: (n: Numbers, c: Choices, ctx: ComputeContext) => FormulaResult;
  /** Sample input used by tests to exercise this mode. */
  example: Record<string, string>;
}

export interface FormulaSpec {
  /** Title used when copying or sharing a result. */
  title: string;
  /** Legend for the mode switcher when there are several modes. */
  modeLegend?: string;
  modes: FormulaMode[];
  /** Recalculate every second while a result is shown (countdowns, clocks). */
  live?: boolean;
}

/** Error tied to one input, shown under that field. */
export class FieldError extends Error {
  constructor(
    public field: string,
    message: string,
  ) {
    super(message);
  }
}

/** Single-mode spec shorthand. */
export function single(
  title: string,
  inputs: InputSpec[],
  compute: FormulaMode["compute"],
  example: Record<string, string>,
): FormulaSpec {
  return {
    title,
    modes: [{ id: "default", label: title, inputs, compute, example }],
  };
}

/** Throw a FieldError unless the condition holds. */
export function ensure(
  condition: boolean,
  field: string,
  message: string,
): asserts condition {
  if (!condition) throw new FieldError(field, message);
}
