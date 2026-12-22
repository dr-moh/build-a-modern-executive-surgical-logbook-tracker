import { StitchIcon } from "@/components/icons/SurgicalIcons";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface PagePlaceholderProps {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
  ocid?: string;
  className?: string;
}

/** Bespoke hairline empty state used across the workspace. */
export function PagePlaceholder({
  title,
  description,
  icon,
  action,
  ocid = "shell.empty_state",
  className,
}: PagePlaceholderProps) {
  return (
    <div
      data-ocid={ocid}
      className={cn(
        "flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-card/60 px-6 py-14 text-center backdrop-blur-sm",
        className,
      )}
    >
      <span className="flex size-14 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground">
        {icon ?? <StitchIcon className="size-6" />}
      </span>
      <p className="font-display text-base font-semibold text-foreground">
        {title}
      </p>
      <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      {action}
    </div>
  );
}

/** Bespoke loading state with a pulsing stitch glyph. */
export function PageLoading({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      data-ocid="shell.loading_state"
      className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card/60 px-6 py-14 text-center backdrop-blur-sm"
    >
      <StitchIcon className="size-7 animate-pulse text-primary motion-reduce:animate-none" />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
