"use client";

import { Download } from "lucide-react";
import { csvFileName, toCsv } from "@/lib/csv";

/** Downloads a table as CSV. Byte-order mark so Excel reads ₹ correctly. */
export function CsvButton({
  caption,
  headers,
  rows,
}: {
  caption: string;
  headers: string[];
  rows: string[][];
}) {
  function download() {
    const blob = new Blob(["\uFEFF", toCsv(headers, rows)], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = csvFileName(caption);
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <button
      type="button"
      onClick={download}
      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-fg-muted hover:bg-surface-muted hover:text-fg print:hidden"
    >
      <Download className="size-3.5" aria-hidden="true" />
      CSV<span className="sr-only">: download {caption}</span>
    </button>
  );
}
