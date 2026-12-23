import type { ReactNode } from "react";

/** Collapsible wrapper for long tables (monthly schedules). */
export function ScheduleDetails({
  summary,
  children,
  open,
}: {
  summary: string;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details open={open} className="group rounded-2xl border border-border">
      <summary className="cursor-pointer px-5 py-4 text-sm font-medium">
        {summary}
      </summary>
      <div className="max-h-[28rem] overflow-y-auto border-t border-border">
        {children}
      </div>
    </details>
  );
}
