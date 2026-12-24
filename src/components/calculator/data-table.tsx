import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CsvButton } from "./csv-button";

type Cell = string | number;
const isPlain = (cell: ReactNode): cell is Cell =>
  typeof cell === "string" || typeof cell === "number";

/**
 * Simple accessible table for schedules and slab breakdowns. Tables of plain
 * text get a CSV download button.
 */
export function DataTable({
  caption,
  headers,
  rows,
  footer,
  className,
}: {
  caption: string;
  headers: string[];
  rows: ReactNode[][];
  footer?: ReactNode[];
  className?: string;
}) {
  const plainRows = rows.every((row) => row.every(isPlain))
    ? rows.map((row) => row.map(String))
    : null;
  if (plainRows && footer?.every(isPlain)) plainRows.push(footer.map(String));

  return (
    <div
      className={cn(
        "overflow-x-auto rounded-2xl border border-border",
        className,
      )}
      tabIndex={0}
      role="region"
      aria-label={caption}
    >
      <table className="w-full text-sm tabular-nums">
        <caption className="px-4 pt-4 text-left font-medium">
          <span className="flex items-center justify-between gap-3">
            {caption}
            {plainRows && plainRows.length > 0 && (
              <CsvButton caption={caption} headers={headers} rows={plainRows} />
            )}
          </span>
        </caption>
        <thead>
          <tr className="border-b border-border text-fg-muted">
            {headers.map((h, i) => (
              <th
                key={h}
                scope="col"
                className={cn(
                  "px-4 py-2 font-medium whitespace-nowrap",
                  i === 0 ? "text-left" : "text-right",
                )}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="border-b border-border/60 last:border-0">
              {row.map((cell, i) =>
                i === 0 ? (
                  <th
                    key={i}
                    scope="row"
                    className="px-4 py-2 text-left font-normal whitespace-nowrap"
                  >
                    {cell}
                  </th>
                ) : (
                  <td
                    key={i}
                    className="px-4 py-2 text-right whitespace-nowrap"
                  >
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
        {footer && (
          <tfoot>
            <tr className="border-t border-border font-semibold">
              {footer.map((cell, i) => (
                <td
                  key={i}
                  className={cn(
                    "px-4 py-2 whitespace-nowrap",
                    i === 0 ? "text-left" : "text-right",
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
