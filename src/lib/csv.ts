/**
 * CSV for result tables (RFC 4180): fields with commas, quotes or line
 * breaks are quoted, quotes are doubled. Values that start with = + - @
 * are prefixed with an apostrophe so spreadsheets do not run them as
 * formulas (CSV injection), except plain numbers like -5 or +2.5.
 */
export function toCsv(headers: string[], rows: string[][]): string {
  const cell = (value: string) => {
    let v = value;
    if (/^[=+\-@\t\r]/.test(v) && !/^[-+]?[\d.,]+%?$/.test(v)) v = `'${v}`;
    return /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  };
  return [headers, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
}

/** "Yearly schedule (₹)" -> "yearly-schedule". */
export function csvFileName(caption: string): string {
  const base = caption
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${base || "table"}.csv`;
}
