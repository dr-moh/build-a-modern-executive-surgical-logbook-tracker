import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  EMERGENCY_ROLE_CODE,
  ROLE_CODING_OPTIONS,
} from "@/lib/institution-presets";
import { cn } from "@/lib/utils";
import { ShieldAlert } from "lucide-react";

interface RoleCodingEditorProps {
  legend: string;
  onChange: (legend: string) => void;
  ocidPrefix?: string;
}

/**
 * Involvement role coding editor. Shows the standard numeric codes plus the
 * emergency flag, and lets the trainee write their own legend line that prints
 * on consolidation sheets and case logs.
 */
export function RoleCodingEditor({
  legend,
  onChange,
  ocidPrefix = "profile",
}: RoleCodingEditorProps) {
  return (
    <div className="grid gap-4">
      <ul className="grid gap-2 sm:grid-cols-2">
        {ROLE_CODING_OPTIONS.map((role, index) => (
          <li
            key={role.code}
            data-ocid={`${ocidPrefix}.role.item.${index + 1}`}
            className="flex items-center gap-3 rounded-lg border border-border bg-background/40 px-3 py-2"
          >
            <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-primary/40 bg-primary/10 font-mono text-sm font-semibold text-primary nums-tabular">
              {role.code}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-foreground">
                {role.label}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {role.hint}
              </span>
            </span>
          </li>
        ))}
        <li
          data-ocid={`${ocidPrefix}.role.item.emergency`}
          className="flex items-center gap-3 rounded-lg border border-accent/40 bg-accent/10 px-3 py-2"
        >
          <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-accent/50 bg-accent/15 font-mono text-sm font-semibold text-accent-foreground nums-tabular">
            {EMERGENCY_ROLE_CODE}
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
              <ShieldAlert
                className="size-3.5 text-accent"
                aria-hidden="true"
              />
              Emergency
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              Appended as an emergency badge
            </span>
          </span>
        </li>
      </ul>

      <div className="grid gap-1.5">
        <Label
          htmlFor={`${ocidPrefix}-role-legend`}
          className="micro-label text-foreground/80"
        >
          Role legend line
        </Label>
        <Input
          id={`${ocidPrefix}-role-legend`}
          data-ocid={`${ocidPrefix}.role_legend_input`}
          value={legend}
          onChange={(event) => onChange(event.target.value)}
          placeholder="e.g. 1 Primary Surgeon · 2 First Assistant · 3 Second Assistant · 4 Observer · E Emergency"
          className={cn(
            "h-10 border-border bg-background/60 font-mono text-xs transition-smooth focus-visible:border-primary/60",
          )}
        />
        <p className="text-xs text-muted-foreground">
          This exact line prints beneath consolidation sheets and case logs.
        </p>
      </div>
    </div>
  );
}
