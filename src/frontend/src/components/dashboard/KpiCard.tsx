import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ComponentType, SVGProps } from "react";

type Accent = "gold" | "emerald" | "crimson";

interface KpiCardProps {
  label: string;
  value: string;
  caption: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  accent: Accent;
  ocid: string;
}

const ACCENT_RULE: Record<Accent, string> = {
  gold: "bg-primary",
  emerald: "bg-[oklch(var(--success))]",
  crimson: "bg-[oklch(var(--chart-3))]",
};

const ACCENT_ICON: Record<Accent, string> = {
  gold: "text-primary",
  emerald: "text-[oklch(var(--success))]",
  crimson: "text-[oklch(var(--chart-3))]",
};

const ACCENT_GLOW: Record<Accent, string> = {
  gold: "bg-primary/10",
  emerald: "bg-[oklch(var(--success))]/10",
  crimson: "bg-[oklch(var(--chart-3))]/10",
};

export function KpiCard({
  label,
  value,
  caption,
  icon: Icon,
  accent,
  ocid,
}: KpiCardProps) {
  return (
    <Card
      data-ocid={ocid}
      className="group relative gap-0 overflow-hidden rounded-lg border-border py-0 shadow-none transition-smooth hover:border-border/80"
    >
      <span
        aria-hidden="true"
        className={cn("absolute inset-y-0 left-0 w-px", ACCENT_RULE[accent])}
      />
      <div className="flex flex-col gap-4 p-5 pl-6">
        <div className="flex items-start justify-between gap-3">
          <span className="micro-label">{label}</span>
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-md",
              ACCENT_GLOW[accent],
            )}
          >
            <Icon className={cn("size-4", ACCENT_ICON[accent])} />
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="nums-tabular font-display text-[2.5rem] font-bold leading-none tracking-tight text-foreground">
            {value}
          </span>
          <span className="nums-tabular font-mono text-[0.7rem] text-muted-foreground">
            {caption}
          </span>
        </div>
      </div>
    </Card>
  );
}
