import type { BreakdownPart } from "@/components/calculator/breakdown-bar";
import type { CalculationResult } from "../types";

/** Parsed numeric inputs, keyed by input id. Optional empty inputs are absent. */
export type Numbers = Record<string, number>;
/** Selected options, keyed by input id. */
export type Choices = Record<string, string>;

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

export type InputSpec = NumberInput | SelectInput;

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
  compute: (n: Numbers, c: Choices) => FormulaResult;
  /** Sample input used by tests to exercise this mode. */
  example: Record<string, string>;
}

export interface FormulaSpec {
  /** Title used when copying or sharing a result. */
  title: string;
  /** Legend for the mode switcher when there are several modes. */
  modeLegend?: string;
  modes: FormulaMode[];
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
