import { formatNumber } from "@/lib/format";

/** Format a computed value for display (default up to 4 decimals). */
export const num = (value: number, decimals = 4) =>
  formatNumber(Math.abs(value) < 1e-12 ? 0 : value, decimals);

/** Format a value with a unit, e.g. "12.5 cm²". */
export const withUnit = (value: number, unit: string, decimals = 4) =>
  unit ? `${num(value, decimals)} ${unit}` : num(value, decimals);

/** Hours (decimal) as "2 h 15 min" or "2 h 15 min 30 s". */
export function duration(hours: number, withSeconds = false): string {
  const totalSeconds = Math.round(hours * 3600);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const parts = [];
  if (h) parts.push(`${formatNumber(h)} h`);
  if (m || (!withSeconds && !h)) parts.push(`${m} min`);
  if (withSeconds && (s || parts.length === 0)) parts.push(`${s} s`);
  return parts.join(" ");
}

/** Minutes (decimal) as "m:ss", e.g. 5.5 -> "5:30". */
export function minutesClock(minutes: number): string {
  const total = Math.round(minutes * 60);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}
