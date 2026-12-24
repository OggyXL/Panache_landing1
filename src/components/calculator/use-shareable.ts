"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { compactInputs, inputsFromSearch, type Inputs } from "@/lib/history";

interface ShareableOptions {
  /** The form's current inputs, as strings. */
  capture: () => Inputs;
  /** Apply inputs from a link; return false if none of them apply. */
  restore: (inputs: Inputs) => boolean;
  /** The form's calculate action. */
  calculate: () => void;
}

/**
 * Makes a form shareable and reopenable: inputs in the page's query string
 * (from a shared link or a history entry) are applied and calculated once
 * on load, and `submit` remembers which inputs produced the shown result.
 *
 * Inputs are never written to the address bar automatically, so finance and
 * health values do not end up in browser history unless the user shares.
 */
export function useShareable({
  capture,
  restore,
  calculate,
}: ShareableOptions) {
  const [inputs, setInputs] = useState<Inputs | null>(null);
  const [pending, setPending] = useState(false);

  function submit() {
    calculate();
    setInputs(compactInputs(capture()));
  }

  const restoreFromUrl = useEffectEvent(() => {
    const found = inputsFromSearch(window.location.search);
    if (found && restore(found)) setPending(true);
  });
  const submitRestored = useEffectEvent(() => submit());

  // The query string only exists in the browser (pages are prerendered), so
  // the link's inputs are applied after hydration, then calculated once the
  // restored values have rendered.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- sync from the URL
  useEffect(() => restoreFromUrl(), []);
  useEffect(() => {
    if (!pending) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot flag
    setPending(false);
    submitRestored();
  }, [pending]);

  return { inputs, submit };
}

/** Copy the keys of `defaults` found in `inputs`; false if none were. */
export function pickInputs<V extends Record<string, string>>(
  defaults: V,
  inputs: Inputs,
): V | null {
  let found = false;
  const next = { ...defaults };
  for (const key of Object.keys(defaults) as (keyof V & string)[]) {
    if (key in inputs) {
      next[key] = inputs[key] as V[typeof key];
      found = true;
    }
  }
  return found ? next : null;
}

/** The value if it is one of `options`, else undefined. */
export function oneOf<T extends string>(
  value: string | undefined,
  options: readonly T[],
): T | undefined {
  return options.find((o) => o === value);
}

interface ExtraState {
  capture: () => Inputs;
  /** Apply extra state (modes, toggles); return true if any was found. */
  restore: (inputs: Inputs) => boolean;
}

/**
 * useShareable for a useCalculatorForm form: its string values are shared
 * as they are, plus any `extra` state kept outside the form (modes, toggles).
 */
export function useShareableForm<V extends Record<string, string>>(
  form: { values: V; setValues: (values: V) => void },
  defaults: V,
  calculate: () => void,
  extra?: ExtraState,
) {
  return useShareable({
    capture: () => ({ ...form.values, ...extra?.capture() }),
    restore: (inputs) => {
      const values = pickInputs(defaults, inputs);
      if (values) form.setValues(values);
      const restoredExtra = extra?.restore(inputs) ?? false;
      return values !== null || restoredExtra;
    },
    calculate,
  });
}

/** "1"/"0" for booleans in links. */
export const flag = (on: boolean) => (on ? "1" : "0");
export const readFlag = (value: string | undefined) =>
  value === "1" ? true : value === "0" ? false : undefined;
