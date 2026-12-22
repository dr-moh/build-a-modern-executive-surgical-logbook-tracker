import { useInstitution } from "@/components/InstitutionProvider";
import { ConsolidationEmptyState } from "@/components/consolidation/ConsolidationEmptyState";
import { ConsolidationSkeleton } from "@/components/consolidation/ConsolidationSkeleton";
import { ConsolidationTable } from "@/components/consolidation/ConsolidationTable";
import {
  buildConsolidationSheet,
  casesForRotation,
} from "@/components/consolidation/consolidation";
import { ForcepsIcon } from "@/components/icons/SurgicalIcons";
import { Button } from "@/components/ui/button";
import { useListCases } from "@/hooks/useQueries";
import { formatCount } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { GraduationCap, Hospital, Printer } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";

const YEAR_SCOPE = "year";

export default function ConsolidationPage() {
  const { active, isLoading: institutionLoading } = useInstitution();
  const { data: cases, isLoading: casesLoading } = useListCases();
  const [scope, setScope] = useState<string>(YEAR_SCOPE);

  const rotations = active?.rotations ?? [];
  const allCases = cases ?? [];

  const activeRotation = rotations.find((r) => r.id.toString() === scope);

  const sheet = useMemo(() => {
    if (scope === YEAR_SCOPE) return buildConsolidationSheet(allCases);
    if (!activeRotation) return buildConsolidationSheet([]);
    return buildConsolidationSheet(
      casesForRotation(allCases, activeRotation.id),
    );
  }, [scope, activeRotation, allCases]);

  const isLoading = institutionLoading || casesLoading;

  const scopeLabel =
    scope === YEAR_SCOPE
      ? `Full Academic Year${active?.academicYear ? ` · ${active.academicYear}` : ""}`
      : (activeRotation?.name ?? "Rotation");

  return (
    <section data-ocid="consolidation.page" className="animate-fade-up">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
            <ForcepsIcon className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-primary">
              Rotation Summary
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Consolidation Sheets
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Auto-computed case counts per rotation and across the full
              academic year, tallied by involvement level.
            </p>
          </div>
        </div>
        <Button asChild variant="outline" className="shrink-0">
          <Link to="/print" data-ocid="consolidation.print_button">
            <Printer className="size-4" aria-hidden="true" />
            Print sheets
          </Link>
        </Button>
      </div>

      <div className="gold-rule mb-6" />

      {/* Scope switcher */}
      <div
        data-ocid="consolidation.scope.tab"
        className="mb-5 flex flex-wrap gap-2"
      >
        <ScopeButton
          active={scope === YEAR_SCOPE}
          onClick={() => setScope(YEAR_SCOPE)}
          icon={<GraduationCap className="size-4" />}
          label="Full Academic Year"
          index={0}
        />
        {rotations.map((rotation, index) => (
          <ScopeButton
            key={rotation.id.toString()}
            active={scope === rotation.id.toString()}
            onClick={() => setScope(rotation.id.toString())}
            icon={<Hospital className="size-4" />}
            label={rotation.name}
            index={index + 1}
          />
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-elevated">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div className="min-w-0">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Operation Consolidation Sheet
            </p>
            <p className="truncate font-display text-base font-semibold text-foreground">
              {scopeLabel}
            </p>
          </div>
          <div className="flex items-baseline gap-2 rounded-md border border-primary/30 bg-primary/10 px-3 py-1.5">
            <span className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Cases
            </span>
            <span className="nums-tabular font-mono text-lg font-bold text-primary">
              {formatCount(sheet.caseCount)}
            </span>
          </div>
        </div>

        {isLoading ? (
          <ConsolidationSkeleton />
        ) : sheet.rows.length === 0 ? (
          <ConsolidationEmptyState hospital={scopeLabel} />
        ) : (
          <ConsolidationTable
            sheet={sheet}
            caption={`Consolidation sheet for ${scopeLabel}`}
            roleLegend={active?.roleLegend}
          />
        )}
      </div>
    </section>
  );
}

function ScopeButton({
  active,
  onClick,
  icon,
  label,
  index,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
  index: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      data-ocid={`consolidation.scope.tab.${index}`}
      className={cn(
        "inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "border-primary/50 bg-primary/15 text-primary"
          : "border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground",
      )}
    >
      {icon}
      <span className="max-w-[14rem] truncate">{label}</span>
    </button>
  );
}
