import { Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const tones = {
  info: { className: "bg-primary-soft text-fg", Icon: Info },
  warning: {
    className: "bg-warning-soft text-warning-fg",
    Icon: TriangleAlert,
  },
};

export function Notice({
  tone = "info",
  children,
  className,
}: {
  tone?: keyof typeof tones;
  children: ReactNode;
  className?: string;
}) {
  const { className: toneClass, Icon } = tones[tone];
  return (
    <div
      className={cn("flex gap-3 rounded-xl p-4 text-sm", toneClass, className)}
    >
      <Icon className="size-5 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
