import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  error?: string;
  hint?: string;
}

export function Textarea({
  id,
  error,
  hint,
  className,
  ...props
}: TextareaProps) {
  return (
    <textarea
      id={id}
      name={id}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
      className={cn(
        "min-h-28 w-full rounded-lg border bg-surface px-3 py-2 font-mono text-base text-fg shadow-xs transition-colors placeholder:text-fg-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0",
        error ? "border-danger" : "border-border",
        className,
      )}
      {...props}
    />
  );
}
