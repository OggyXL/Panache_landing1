"use client";

import { useEffect, useEffectEvent } from "react";

/** Page actions triggered by global keyboard shortcuts. */
export type ShortcutAction =
  | "copy-result"
  | "share-result"
  | "save-result"
  | "print-result"
  | "toggle-favorite";

export interface Shortcut {
  keys: string[];
  description: string;
  /** Only meaningful on calculator pages. */
  calculatorOnly?: boolean;
}

export const SHORTCUTS: Shortcut[] = [
  { keys: ["/"], description: "Search calculators" },
  { keys: ["Ctrl", "K"], description: "Search calculators (⌘ K on Mac)" },
  { keys: ["Enter"], description: "Calculate", calculatorOnly: true },
  { keys: ["Esc"], description: "Reset the form", calculatorOnly: true },
  {
    keys: ["F"],
    description: "Add or remove from favorites",
    calculatorOnly: true,
  },
  { keys: ["C"], description: "Copy the result", calculatorOnly: true },
  {
    keys: ["L"],
    description: "Copy a link to this calculation",
    calculatorOnly: true,
  },
  { keys: ["S"], description: "Save this calculation", calculatorOnly: true },
  { keys: ["P"], description: "Print or save as PDF", calculatorOnly: true },
  { keys: ["H"], description: "Open your saved calculators and history" },
  { keys: ["?"], description: "Show keyboard shortcuts" },
];

/** Single-letter shortcuts and the action each one fires. */
export const LETTER_ACTIONS: Record<string, ShortcutAction> = {
  f: "toggle-favorite",
  c: "copy-result",
  l: "share-result",
  s: "save-result",
  p: "print-result",
};

const EVENT = "qalviro:shortcut";

export function emitShortcut(action: ShortcutAction) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: action }));
}

/** Run `handler` when the shortcut for `action` is pressed. */
export function useShortcut(action: ShortcutAction, handler: () => void) {
  const onAction = useEffectEvent(handler);
  useEffect(() => {
    function listener(event: Event) {
      if ((event as CustomEvent<ShortcutAction>).detail === action) onAction();
    }
    window.addEventListener(EVENT, listener);
    return () => window.removeEventListener(EVENT, listener);
  }, [action]);
}

/** True when a key press is meant for a text field, not a shortcut. */
export function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    target.closest(
      "input, textarea, select, [contenteditable=''], [contenteditable='true']",
    ) !== null
  );
}

/** Print the page, expanding collapsed sections so they are included. */
export function printPage() {
  document.querySelectorAll("details").forEach((d) => (d.open = true));
  window.print();
}
