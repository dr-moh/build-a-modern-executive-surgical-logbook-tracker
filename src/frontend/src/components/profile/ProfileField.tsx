import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface ProfileFieldProps {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  mono?: boolean;
  ocid: string;
  className?: string;
  trailing?: ReactNode;
  /** Marks the field as required for assistive tech and shows the asterisk. */
  required?: boolean;
  /** Inline validation message rendered beneath the input. */
  error?: string;
  autoFocus?: boolean;
}

/**
 * Labelled text input used across the institution setup form. Uppercase
 * micro-label, optional monospace tabular numerals, hint and trailing slot.
 * Validation is inline (never the browser's native bubble) so the onboarding
 * dialog can surface a single clear message for the one required field.
 */
export function ProfileField({
  id,
  label,
  hint,
  value,
  onChange,
  placeholder,
  mono,
  ocid,
  className,
  trailing,
  required,
  error,
  autoFocus,
}: ProfileFieldProps) {
  const errorId = `${id}-error`;
  return (
    <div className={cn("grid gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor={id} className="micro-label text-foreground/80">
          {label}
          {required && (
            <span className="ml-1 text-primary" aria-hidden="true">
              *
            </span>
          )}
        </Label>
        {hint && (
          <span className="text-[0.6rem] uppercase tracking-wider text-muted-foreground">
            {hint}
          </span>
        )}
      </div>
      <div className="relative">
        <Input
          id={id}
          data-ocid={ocid}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          autoFocus={autoFocus}
          className={cn(
            "h-10 border-border bg-background/60 transition-smooth focus-visible:border-primary/60",
            mono && "nums-tabular font-mono",
            trailing && "pr-10",
            error && "border-destructive/60 focus-visible:border-destructive",
          )}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-1.5">
            {trailing}
          </div>
        )}
      </div>
      {error && (
        <p
          id={errorId}
          data-ocid={`${ocid}.error_state`}
          className="text-xs font-medium text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}
