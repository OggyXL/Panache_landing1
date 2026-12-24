"use client";

import { Check, Copy, Delete, History, Share2, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/cn";
import {
  evaluate,
  ExpressionError,
  formatResult,
  tryEvaluate,
  type AngleMode,
  type DisplayPrecision,
} from "@/lib/expression";
import { createLocalStore, isArrayOf, useLocalStore } from "@/lib/local-store";
import { copyText, shareText } from "@/lib/share";

interface HistoryEntry {
  id: string;
  expression: string;
  result: number;
}

const MAX_HISTORY = 30;
const historyStore = createLocalStore<HistoryEntry[]>(
  "qalviro:calculator-history",
  [],
  isArrayOf<HistoryEntry>("id", "expression", "result"),
);

interface Key {
  label: ReactNode;
  /** Text inserted into the expression. */
  insert?: string;
  action?: "clear" | "backspace" | "equals";
  /** Spoken name. Must start with any visible text (voice control users say what they see). */
  ariaLabel?: string;
  variant?: "digit" | "op" | "fn" | "accent" | "danger";
  wide?: boolean;
}

const STANDARD_KEYS: Key[] = [
  {
    label: "AC",
    action: "clear",
    ariaLabel: "AC, all clear",
    variant: "danger",
  },
  {
    label: <Delete className="mx-auto size-5" aria-hidden="true" />,
    action: "backspace",
    ariaLabel: "Backspace",
    variant: "op",
  },
  { label: "%", insert: "%", ariaLabel: "Percent", variant: "op" },
  { label: "÷", insert: "÷", ariaLabel: "Divide", variant: "op" },
  { label: "7", insert: "7" },
  { label: "8", insert: "8" },
  { label: "9", insert: "9" },
  { label: "×", insert: "×", ariaLabel: "Multiply", variant: "op" },
  { label: "4", insert: "4" },
  { label: "5", insert: "5" },
  { label: "6", insert: "6" },
  { label: "−", insert: "−", ariaLabel: "Minus", variant: "op" },
  { label: "1", insert: "1" },
  { label: "2", insert: "2" },
  { label: "3", insert: "3" },
  { label: "+", insert: "+", ariaLabel: "Plus", variant: "op" },
  { label: "(", insert: "(", ariaLabel: "Open bracket", variant: "op" },
  { label: ")", insert: ")", ariaLabel: "Close bracket", variant: "op" },
  { label: "0", insert: "0" },
  { label: ".", insert: ".", ariaLabel: "Decimal point" },
  {
    label: "Ans",
    insert: "Ans",
    ariaLabel: "Ans, previous answer",
    variant: "op",
  },
  {
    label: "=",
    action: "equals",
    ariaLabel: "Equals",
    variant: "accent",
    wide: true,
  },
];

const SCIENTIFIC_KEYS: Key[] = [
  { label: "sin", insert: "sin(", variant: "fn" },
  { label: "cos", insert: "cos(", variant: "fn" },
  { label: "tan", insert: "tan(", variant: "fn" },
  { label: "π", insert: "π", ariaLabel: "Pi", variant: "fn" },
  { label: "e", insert: "e", ariaLabel: "e, Euler's number", variant: "fn" },
  {
    label: (
      <>
        sin<sup>−1</sup>
      </>
    ),
    insert: "asin(",
    ariaLabel: "sin−1, inverse sine",
    variant: "fn",
  },
  {
    label: (
      <>
        cos<sup>−1</sup>
      </>
    ),
    insert: "acos(",
    ariaLabel: "cos−1, inverse cosine",
    variant: "fn",
  },
  {
    label: (
      <>
        tan<sup>−1</sup>
      </>
    ),
    insert: "atan(",
    ariaLabel: "tan−1, inverse tangent",
    variant: "fn",
  },
  {
    label: (
      <>
        x<sup>2</sup>
      </>
    ),
    insert: "^2",
    ariaLabel: "x2, square",
    variant: "fn",
  },
  {
    label: (
      <>
        x<sup>y</sup>
      </>
    ),
    insert: "^",
    ariaLabel: "xy, power",
    variant: "fn",
  },
  {
    label: "ln",
    insert: "ln(",
    ariaLabel: "ln, natural logarithm",
    variant: "fn",
  },
  {
    label: "log",
    insert: "log(",
    ariaLabel: "log, base 10 logarithm",
    variant: "fn",
  },
  { label: "√", insert: "√(", ariaLabel: "Square root", variant: "fn" },
  { label: "∛", insert: "∛(", ariaLabel: "Cube root", variant: "fn" },
  { label: "x!", insert: "!", ariaLabel: "x!, factorial", variant: "fn" },
  {
    label: (
      <>
        10<sup>x</sup>
      </>
    ),
    insert: "10^(",
    ariaLabel: "10x, ten to the power",
    variant: "fn",
  },
  {
    label: (
      <>
        e<sup>x</sup>
      </>
    ),
    insert: "exp(",
    ariaLabel: "ex, e to the power",
    variant: "fn",
  },
  { label: "1/x", insert: "1/(", ariaLabel: "1/x, reciprocal", variant: "fn" },
  {
    label: "|x|",
    insert: "abs(",
    ariaLabel: "|x|, absolute value",
    variant: "fn",
  },
  {
    label: "×10ˣ",
    insert: "×10^(",
    ariaLabel: "×10ˣ, times ten to the power",
    variant: "fn",
  },
];

/** Keys typed on a physical keyboard that map straight into the expression. */
const TYPABLE = /^[0-9.+\-*/^()%!]$/;

const keyClasses: Record<NonNullable<Key["variant"]>, string> = {
  digit: "bg-surface text-fg hover:bg-surface-muted border border-border",
  op: "bg-surface-muted text-fg hover:bg-border",
  fn: "bg-surface-muted text-fg hover:bg-border text-sm",
  accent: "bg-primary text-primary-fg hover:bg-primary-hover",
  danger: "bg-surface-muted text-danger hover:bg-border",
};

const startsNewExpression = (text: string) => /^[0-9.(π√∛a-zA-Z]/.test(text);

interface KeypadCalculatorProps {
  scientific?: boolean;
  title: string;
}

export function KeypadCalculator({
  scientific = false,
  title,
}: KeypadCalculatorProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [expression, setExpression] = useState("");
  const [angle, setAngle] = useState<AngleMode>("deg");
  const [precision, setPrecision] = useState<DisplayPrecision>("auto");
  const [ans, setAns] = useState(0);
  const [last, setLast] = useState<{
    expression: string;
    result: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [copied, setCopied] = useState(false);
  const history = useLocalStore(historyStore);

  const options = { angle, ans };
  const preview =
    expression && !justEvaluated ? tryEvaluate(expression, options) : null;

  function insert(text: string) {
    setError(null);
    let base = expression;
    if (justEvaluated) {
      // After "=", a number starts fresh while an operator continues from the answer.
      base = startsNewExpression(text) ? "" : String(ans);
      setJustEvaluated(false);
    }
    const input = inputRef.current;
    const focused = input && document.activeElement === input && !justEvaluated;
    if (
      focused &&
      input.selectionStart !== null &&
      input.selectionEnd !== null
    ) {
      const start = input.selectionStart;
      const next = base.slice(0, start) + text + base.slice(input.selectionEnd);
      setExpression(next);
      requestAnimationFrame(() =>
        input.setSelectionRange(start + text.length, start + text.length),
      );
    } else {
      setExpression(base + text);
    }
  }

  function backspace() {
    setError(null);
    setJustEvaluated(false);
    const input = inputRef.current;
    if (
      input &&
      document.activeElement === input &&
      input.selectionStart !== null
    ) {
      const { selectionStart: start, selectionEnd: end } = input;
      if (start !== end && end !== null) {
        setExpression(expression.slice(0, start) + expression.slice(end));
        requestAnimationFrame(() => input.setSelectionRange(start, start));
        return;
      }
      if (start === 0) return;
      setExpression(expression.slice(0, start - 1) + expression.slice(start));
      requestAnimationFrame(() =>
        input.setSelectionRange(start - 1, start - 1),
      );
      return;
    }
    // Remove whole function names like "sin(" in one step.
    const fn = /(asin|acos|atan|sin|cos|tan|log|ln|exp|abs|sqrt|Ans)\(?$/.exec(
      expression,
    );
    setExpression(
      fn ? expression.slice(0, -fn[0].length) : expression.slice(0, -1),
    );
  }

  function clear() {
    setExpression("");
    setError(null);
    setLast(null);
    setJustEvaluated(false);
  }

  function equals() {
    if (!expression.trim()) return;
    try {
      const result = evaluate(expression, options);
      setAns(result);
      setLast({ expression, result });
      setExpression(String(result));
      setJustEvaluated(true);
      setError(null);
      historyStore.write((prev) =>
        [
          { id: `${Date.now()}-${prev.length}`, expression, result },
          ...prev,
        ].slice(0, MAX_HISTORY),
      );
    } catch (e) {
      setError(e instanceof ExpressionError ? e.message : "Invalid expression");
    }
  }

  function press(key: Key) {
    if (key.action === "clear") clear();
    else if (key.action === "backspace") backspace();
    else if (key.action === "equals") equals();
    else if (key.insert) insert(key.insert);
  }

  // Physical keyboard support while focus is not in another form control.
  const handlers = useRef({ insert, backspace, clear, equals, justEvaluated });
  useEffect(() => {
    handlers.current = { insert, backspace, clear, equals, justEvaluated };
  });
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement;
      const inDisplay = target === inputRef.current;
      const inOtherControl =
        !inDisplay &&
        target.closest("input, textarea, select, [contenteditable]");
      if (inOtherControl) return;
      // Let focused buttons handle Enter/Space natively (keyboard accessibility).
      if (
        target.closest("button, a, summary") &&
        (event.key === "Enter" || event.key === " ")
      )
        return;

      const h = handlers.current;
      if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        h.equals();
      } else if (
        event.key === "Escape" ||
        (event.key === "Delete" && !inDisplay)
      ) {
        event.preventDefault();
        h.clear();
      } else if (!inDisplay && event.key === "Backspace") {
        event.preventDefault();
        h.backspace();
      } else if (h.justEvaluated && /^[+\-*/^%!]$/.test(event.key)) {
        // After "=", an operator continues from the answer, even when typing in the display.
        event.preventDefault();
        h.insert(event.key);
      } else if (!inDisplay && TYPABLE.test(event.key)) {
        event.preventDefault();
        h.insert(event.key);
      }
    }
    // Capture phase: the calculator claims keys like "/" before page-wide shortcuts see them.
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, []);

  async function copyResult() {
    const value = last
      ? formatResult(last.result, precision)
      : preview !== null
        ? formatResult(preview, precision)
        : null;
    if (value === null) return;
    if (await copyText(value.replace(/,/g, ""))) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  }

  const displayValue =
    error ??
    (justEvaluated && last
      ? formatResult(last.result, precision)
      : preview !== null
        ? formatResult(preview, precision)
        : "");

  const renderKey = (key: Key, i: number) => (
    <button
      key={i}
      type="button"
      aria-label={key.ariaLabel}
      // Keep focus where it is so Enter after a click evaluates instead of re-pressing the key.
      onPointerDown={(e) => e.preventDefault()}
      onClick={() => press(key)}
      className={cn(
        "h-12 rounded-xl font-medium transition-colors select-none active:scale-[0.97] sm:h-14",
        keyClasses[key.variant ?? "digit"],
        key.wide && "col-span-3",
        key.variant !== "fn" && "text-lg",
      )}
    >
      {key.label}
    </button>
  );

  return (
    <div
      ref={rootRef}
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]"
    >
      <div className="flex flex-col gap-4">
        {scientific && (
          <div className="grid gap-4 sm:grid-cols-2">
            <SegmentedControl
              name="angle"
              legend="Angle unit"
              value={angle}
              options={[
                { value: "deg", label: "Degrees" },
                { value: "rad", label: "Radians" },
              ]}
              onChange={setAngle}
            />
            <div className="flex flex-col gap-2">
              <label htmlFor="precision" className="text-sm font-medium">
                Display precision
              </label>
              <Select
                id="precision"
                value={String(precision)}
                onChange={(e) => {
                  const v = e.target.value;
                  setPrecision(
                    v === "auto" || v === "sci"
                      ? v
                      : (Number(v) as DisplayPrecision),
                  );
                }}
              >
                <option value="auto">Automatic</option>
                <option value="2">2 decimal places</option>
                <option value="4">4 decimal places</option>
                <option value="6">6 decimal places</option>
                <option value="8">8 decimal places</option>
                <option value="10">10 decimal places</option>
                <option value="sci">Scientific notation</option>
              </Select>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-border bg-surface-muted p-4">
          <div className="flex min-h-6 items-center justify-between gap-2 text-sm text-fg-muted">
            <span className="truncate font-mono">
              {last && justEvaluated ? `${last.expression} =` : "\u00a0"}
            </span>
            {scientific && (
              <span className="shrink-0 rounded bg-surface px-1.5 text-xs uppercase">
                {angle}
              </span>
            )}
          </div>
          <label htmlFor="expression" className="sr-only">
            Expression
          </label>
          <input
            ref={inputRef}
            id="expression"
            value={justEvaluated ? "" : expression}
            placeholder={justEvaluated ? "" : "0"}
            onChange={(e) => {
              setExpression(e.target.value);
              setJustEvaluated(false);
              setError(null);
            }}
            inputMode="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="w-full bg-transparent text-right font-mono text-2xl outline-none sm:text-3xl"
          />
          <div className="mt-1 flex items-center justify-between gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={copyResult}
              aria-label="Copy result"
              className="shrink-0"
            >
              {copied ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
            </Button>
            <output
              htmlFor="expression"
              aria-live="polite"
              className={cn(
                "min-h-10 truncate text-right font-semibold tabular-nums",
                error
                  ? "text-base text-danger"
                  : justEvaluated
                    ? "text-3xl text-primary sm:text-4xl"
                    : "text-xl text-fg-muted",
              )}
            >
              {displayValue}
            </output>
          </div>
        </div>

        <div
          className={cn("grid gap-4", scientific && "xl:grid-cols-[1fr_1.1fr]")}
        >
          {scientific && (
            <div className="grid grid-cols-5 content-start gap-2">
              {SCIENTIFIC_KEYS.map(renderKey)}
            </div>
          )}
          <div className="grid grid-cols-4 gap-2">
            {STANDARD_KEYS.map(renderKey)}
          </div>
        </div>
        <p className="text-xs text-fg-muted">
          Keyboard: type numbers and{" "}
          <kbd className="rounded border border-border px-1">
            + − * / ^ ( ) %
          </kbd>
          , press <kbd className="rounded border border-border px-1">Enter</kbd>{" "}
          for the result,{" "}
          <kbd className="rounded border border-border px-1">Backspace</kbd> to
          delete and{" "}
          <kbd className="rounded border border-border px-1">Esc</kbd> to clear.
        </p>
      </div>

      <aside
        aria-labelledby="history-heading"
        className="flex flex-col rounded-2xl border border-border bg-surface p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            id="history-heading"
            className="flex items-center gap-2 font-semibold"
          >
            <History className="size-4" aria-hidden="true" />
            History
          </h2>
          <div className="flex gap-1">
            {last && (
              <Button
                variant="ghost"
                size="sm"
                aria-label="Share last result"
                onClick={() =>
                  shareText(
                    title,
                    `${last.expression} = ${formatResult(last.result, precision)}`,
                  )
                }
              >
                <Share2 className="size-4" aria-hidden="true" />
              </Button>
            )}
            {history.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => historyStore.write([])}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Clear
              </Button>
            )}
          </div>
        </div>
        {history.length === 0 ? (
          <p className="mt-3 text-sm text-fg-muted">
            Your calculations appear here. History is saved only on this device.
          </p>
        ) : (
          <ul className="mt-3 flex max-h-96 flex-col gap-1 overflow-y-auto lg:max-h-[28rem]">
            {history.map((entry) => (
              <li key={entry.id} className="group flex items-start gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setExpression(entry.expression);
                    setJustEvaluated(false);
                    setError(null);
                  }}
                  className="min-w-0 flex-1 rounded-lg px-2 py-1.5 text-right hover:bg-surface-muted"
                  title="Use this expression"
                >
                  <span className="block truncate font-mono text-xs text-fg-muted">
                    {entry.expression}
                  </span>
                  <span className="block truncate font-medium tabular-nums">
                    = {formatResult(entry.result)}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${entry.expression} from history`}
                  onClick={() =>
                    historyStore.write((prev) =>
                      prev.filter((h) => h.id !== entry.id),
                    )
                  }
                  className="mt-1 rounded p-1 text-fg-muted opacity-60 group-hover:opacity-100 hover:bg-surface-muted hover:text-danger focus-visible:opacity-100"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}
