"use client";

import { Keyboard, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  emitShortcut,
  isTyping,
  LETTER_ACTIONS,
  SHORTCUTS,
} from "@/lib/shortcuts";

const OPEN_EVENT = "qalviro:open-shortcuts";

/** Opens the shortcuts dialog from anywhere, e.g. a footer button. */
export function ShortcutsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
      className={className}
    >
      <Keyboard className="size-4" aria-hidden="true" />
      Keyboard shortcuts
    </button>
  );
}

/**
 * Page-wide single-key shortcuts (ignored while typing in a field) and the
 * "?" help dialog. Search focus (/ and Ctrl+K) lives in the search box.
 */
export function KeyboardShortcuts() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const open = () => dialog.current?.showModal();

    function onKeyDown(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        isTyping(event.target) ||
        dialog.current?.open
      )
        return;
      const key = event.key.toLowerCase();
      if (event.key === "?") {
        event.preventDefault();
        open();
      } else if (key === "h") {
        event.preventDefault();
        router.push("/saved");
      } else if (LETTER_ACTIONS[key]) {
        event.preventDefault();
        emitShortcut(LETTER_ACTIONS[key]);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_EVENT, open);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_EVENT, open);
    };
  }, [router]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="shortcuts-title"
      onClick={(e) => {
        // A click on the backdrop lands on the dialog element itself.
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-2xl border border-border bg-surface p-0 text-fg shadow-xl backdrop:bg-black/40 print:hidden"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 id="shortcuts-title" className="text-lg font-semibold">
            Keyboard shortcuts
          </h2>
          <form method="dialog">
            <button
              aria-label="Close"
              className="inline-flex size-9 items-center justify-center rounded-lg text-fg-muted hover:bg-surface-muted hover:text-fg"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </form>
        </div>
        <p className="mt-1 text-sm text-fg-muted">
          Letter keys work when you are not typing in a field.
        </p>
        <table className="mt-4 w-full text-sm">
          <caption className="sr-only">Keyboard shortcuts</caption>
          <tbody className="divide-y divide-border">
            {SHORTCUTS.map((s) => (
              <tr key={s.description}>
                <td className="py-2 pr-4 whitespace-nowrap">
                  {s.keys.map((k, i) => (
                    <span key={k}>
                      {i > 0 && <span className="px-1 text-fg-muted">+</span>}
                      <kbd className="rounded border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-xs">
                        {k}
                      </kbd>
                    </span>
                  ))}
                </td>
                <td className="py-2 text-fg-muted">
                  {s.description}
                  {s.calculatorOnly && (
                    <span className="sr-only"> (on calculator pages)</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </dialog>
  );
}
