import { cn } from "@/lib/cn";

export interface BreakdownPart {
  label: string;
  value: number;
  /** Display string for the value. */
  display: string;
}

const swatches = [
  "bg-primary",
  "bg-amber-500",
  "bg-emerald-500",
  "bg-rose-500",
];

/** Proportional horizontal bar with a legend, e.g. principal vs interest. */
export function BreakdownBar({
  title,
  parts,
  className,
}: {
  title: string;
  parts: BreakdownPart[];
  className?: string;
}) {
  const total = parts.reduce((sum, p) => sum + Math.max(p.value, 0), 0);
  if (total <= 0) return null;
  const pct = (v: number) => (Math.max(v, 0) / total) * 100;

  return (
    <figure className={cn("rounded-2xl border border-border p-5", className)}>
      <figcaption className="text-sm font-medium">{title}</figcaption>
      <div
        className="mt-3 flex h-4 overflow-hidden rounded-full bg-surface-muted"
        role="img"
        aria-label={parts
          .map((p) => `${p.label} ${pct(p.value).toFixed(1)}%`)
          .join(", ")}
      >
        {parts.map((p, i) => (
          <div
            key={p.label}
            className={swatches[i % swatches.length]}
            style={{ width: `${pct(p.value)}%` }}
          />
        ))}
      </div>
      <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        {parts.map((p, i) => (
          <li key={p.label} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={cn("size-3 rounded-sm", swatches[i % swatches.length])}
            />
            <span className="text-fg-muted">{p.label}</span>
            <span className="ml-auto font-medium tabular-nums">
              {p.display}{" "}
              <span className="text-fg-muted">
                ({pct(p.value).toFixed(1)}%)
              </span>
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
