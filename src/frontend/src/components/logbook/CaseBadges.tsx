import { useInstitution } from "@/components/InstitutionProvider";
import { cn } from "@/lib/utils";
import { ShieldAlert } from "lucide-react";
import {
  isAdverseOutcome,
  isStableOutcome,
  resolveRoleCoding,
} from "./constants";

/** Involvement badge: role code, with an (E) suffix for emergencies. */
export function InvolvementBadge({
  involvement,
  emergency,
}: {
  involvement: bigint;
  emergency: boolean;
}) {
  const { active } = useInstitution();
  const coding = resolveRoleCoding(active?.roleLegend);
  const option = coding.find((entry) => entry.value === involvement);
  const code = option?.code ?? involvement.toString();
  const label = option?.label ?? `Level ${involvement.toString()}`;

  return (
    <span
      data-ocid="logbook.involvement_badge"
      className={cn(
        "nums-tabular inline-flex h-6 min-w-6 items-center justify-center gap-0.5 rounded-md border px-1.5 font-mono text-xs font-semibold",
        emergency
          ? "border-destructive/50 bg-destructive/15 text-destructive"
          : "border-primary/40 bg-primary/10 text-primary",
      )}
      title={emergency ? `${label} · Emergency` : label}
    >
      {code}
      {emergency ? <span className="text-[0.65rem] font-bold">(E)</span> : null}
    </span>
  );
}

/** Emergency marker shown in the table row. */
export function EmergencyFlag() {
  return (
    <span
      data-ocid="logbook.emergency_flag"
      className="inline-flex items-center gap-1 rounded-md border border-destructive/50 bg-destructive/15 px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-destructive"
    >
      <ShieldAlert className="size-3" aria-hidden="true" />
      Emergency
    </span>
  );
}

/** Outcome pill: emerald for stable, crimson for adverse, muted otherwise. */
export function OutcomePill({ outcome }: { outcome: string }) {
  const tone = isStableOutcome(outcome)
    ? "border-success/50 bg-success/15 text-success"
    : isAdverseOutcome(outcome)
      ? "border-destructive/50 bg-destructive/15 text-destructive"
      : "border-border bg-muted text-muted-foreground";

  return (
    <span
      data-ocid="logbook.outcome_pill"
      className={cn(
        "inline-flex max-w-[14rem] items-center truncate rounded-md border px-2 py-0.5 text-xs font-medium",
        tone,
      )}
      title={outcome}
    >
      {outcome || "—"}
    </span>
  );
}
