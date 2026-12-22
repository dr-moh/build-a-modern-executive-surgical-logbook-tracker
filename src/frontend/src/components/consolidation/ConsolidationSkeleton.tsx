import { StitchIcon } from "@/components/icons/SurgicalIcons";
import { Skeleton } from "@/components/ui/skeleton";

const SKELETON_ROWS = Array.from(
  { length: 6 },
  (_, i) => `consolidation-skeleton-${i}`,
);

/** Layout-matched loading skeleton for the consolidation sheet. */
export function ConsolidationSkeleton() {
  return (
    <div data-ocid="consolidation.loading_state" className="p-4">
      <div className="mb-3 flex items-center gap-2 text-muted-foreground">
        <StitchIcon className="size-4 animate-pulse" />
        <span className="text-[0.65rem] font-semibold uppercase tracking-[0.18em]">
          Tallying operative records
        </span>
      </div>
      <Skeleton className="mb-3 h-9 w-full" />
      <div className="space-y-2">
        {SKELETON_ROWS.map((id) => (
          <Skeleton key={id} className="h-10 w-full" />
        ))}
      </div>
    </div>
  );
}
