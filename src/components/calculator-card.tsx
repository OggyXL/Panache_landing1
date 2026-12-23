import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { calculatorHref } from "@/calculators/registry";
import type { CalculatorEntry } from "@/calculators/types";
import { Badge } from "@/components/ui/badge";

export function CalculatorCard({ entry }: { entry: CalculatorEntry }) {
  if (entry.status !== "available") {
    return (
      <div className="flex h-full flex-col gap-1 rounded-xl border border-dashed border-border p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-medium text-fg-muted">{entry.title}</h3>
          <Badge className="shrink-0">Coming soon</Badge>
        </div>
        <p className="text-sm text-fg-muted">{entry.description}</p>
      </div>
    );
  }
  return (
    <Link
      href={calculatorHref(entry)}
      className="group flex h-full flex-col gap-1 rounded-xl border border-border bg-surface p-4 shadow-xs transition-colors hover:border-primary/50"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-medium group-hover:text-primary">{entry.title}</h3>
        <ArrowRight
          className="size-4 shrink-0 text-fg-muted group-hover:text-primary"
          aria-hidden="true"
        />
      </div>
      <p className="line-clamp-2 text-sm text-fg-muted">{entry.description}</p>
    </Link>
  );
}
