import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  count?: number;
  action?: ReactNode;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  icon: Icon,
  count,
  action,
}: SectionHeaderProps) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        <span className="relative flex size-10 shrink-0 items-center justify-center rounded-[10px] border border-border bg-card text-primary shadow-panel">
          <span
            aria-hidden="true"
            className="absolute inset-x-2 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent"
          />
          <Icon className="size-[18px]" strokeWidth={1.5} />
        </span>
        <div className="min-w-0">
          <p className="micro-label text-primary">{eyebrow}</p>
          <h2 className="mt-1.5 flex items-baseline gap-2 font-display text-lg font-semibold tracking-tight text-foreground">
            <span className="min-w-0 truncate">{title}</span>
            {typeof count === "number" && (
              <span
                className={cn(
                  "nums-tabular inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-border bg-muted/60 px-1.5 font-mono text-[0.6875rem] font-medium leading-none text-muted-foreground",
                )}
                aria-label={`${count} ${count === 1 ? "entry" : "entries"}`}
              >
                {count}
              </span>
            )}
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
      {action}
    </div>
  );
}
