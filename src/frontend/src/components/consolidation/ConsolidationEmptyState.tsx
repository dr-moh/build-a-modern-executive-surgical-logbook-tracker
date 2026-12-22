import { ForcepsIcon } from "@/components/icons/SurgicalIcons";

/** Empty state shown when a rotation has no logged cases yet. */
export function ConsolidationEmptyState({ hospital }: { hospital: string }) {
  return (
    <div
      data-ocid="consolidation.empty_state"
      className="flex flex-col items-center gap-4 px-6 py-16 text-center"
    >
      <span className="relative flex size-16 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground">
        <span className="absolute inset-0 rounded-full border border-primary/20" />
        <ForcepsIcon className="size-7" />
      </span>
      <div className="space-y-1.5">
        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          No operative records
        </p>
        <p className="font-display text-base font-semibold text-foreground">
          No cases logged at {hospital}
        </p>
        <p className="mx-auto max-w-sm text-sm text-muted-foreground">
          Once you record cases for this rotation, their involvement levels will
          be tallied here automatically.
        </p>
      </div>
    </div>
  );
}
