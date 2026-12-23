import type { ChangeEvent } from "react";
import { Field, Input } from "@/components/ui/field";
import { cn } from "@/lib/cn";

interface NumberFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  hint?: string;
  placeholder?: string;
  /** Shown inside the input on the left, e.g. "₹". */
  prefix?: string;
  /** Shown inside the input on the right, e.g. "%" or "years". */
  suffix?: string;
  className?: string;
}

/** Numeric text input with optional unit adornments. */
export function NumberField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  placeholder = "0",
  prefix,
  suffix,
  className,
}: NumberFieldProps) {
  return (
    <Field
      id={id}
      label={label}
      error={error}
      hint={hint}
      className={className}
    >
      <div className="relative">
        {prefix && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-fg-muted"
          >
            {prefix}
          </span>
        )}
        <Input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          placeholder={placeholder}
          value={value}
          error={error}
          hint={hint}
          onChange={onChange}
          className={cn(prefix && "pl-8", suffix && "pr-16")}
        />
        {suffix && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-fg-muted"
          >
            {suffix}
          </span>
        )}
      </div>
    </Field>
  );
}
