import type { CaseRecord } from "@/backend";
import { INVOLVEMENT_ROLES } from "@/components/dashboard/dashboard-data";
import { ScalpelIcon, TrayIcon } from "@/components/icons/SurgicalIcons";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDate, formatSeqNo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

function roleLabel(level: bigint): string {
  const match = INVOLVEMENT_ROLES.find((role) => role.level === Number(level));
  return match?.label ?? "—";
}

export function RecentCases({ cases }: { cases: CaseRecord[] }) {
  return (
    <Card
      data-ocid="dashboard.recent_cases"
      className="gap-0 rounded-lg border-border py-0 shadow-none"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-sm font-semibold tracking-tight text-foreground">
            Recent Cases
          </h2>
          <p className="micro-label">Latest logbook entries</p>
        </div>
        <Link
          to="/logbook"
          data-ocid="dashboard.view_logbook_link"
          className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-primary transition-smooth hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          View logbook
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
      <ul className="divide-y divide-border">
        {cases.map((record, index) => (
          <li key={record.id.toString()}>
            <Link
              to="/logbook"
              data-ocid={`dashboard.recent_case.${index + 1}`}
              className="flex items-center gap-3 px-5 py-3 transition-smooth hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              <span className="nums-tabular w-9 shrink-0 font-mono text-xs text-muted-foreground">
                {formatSeqNo(record.seqNo)}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-sm font-medium text-foreground">
                  {record.procedure || record.diagnosis || "Untitled case"}
                </span>
                <span className="nums-tabular truncate font-mono text-[0.7rem] text-muted-foreground">
                  {formatDate(record.date)} · MRN {record.mrn || "—"}
                </span>
              </span>
              <span className="hidden shrink-0 sm:block">
                <Badge
                  variant="outline"
                  className="border-primary/40 font-mono text-[0.65rem] text-primary"
                >
                  {roleLabel(record.involvement)}
                </Badge>
              </span>
              {record.emergency && (
                <Badge
                  variant="destructive"
                  className="shrink-0 font-mono text-[0.6rem] uppercase tracking-widest"
                >
                  Emergency
                </Badge>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function RecentCasesSkeleton() {
  const rows = Array.from({ length: 4 }, (_, i) => `recent-skeleton-${i}`);
  return (
    <Card className="gap-0 rounded-lg border-border py-0 shadow-none">
      <div className="flex items-center gap-2 border-b border-border px-5 py-4">
        <TrayIcon className="size-4 text-muted-foreground" />
        <div className="h-3 w-28 animate-pulse rounded bg-muted" />
      </div>
      <ul className="divide-y divide-border">
        {rows.map((id) => (
          <li key={id} className="flex items-center gap-3 px-5 py-3">
            <div className="h-3 w-8 animate-pulse rounded bg-muted" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
              <div className="h-2.5 w-1/3 animate-pulse rounded bg-muted" />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function EmptyCases({ className }: { className?: string }) {
  return (
    <Card
      data-ocid="dashboard.empty_state"
      className={cn(
        "items-center gap-0 rounded-lg border-dashed border-border py-0 text-center shadow-none",
        className,
      )}
    >
      <div className="flex flex-col items-center gap-5 px-6 py-14">
        <span className="relative flex size-16 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary">
          <ScalpelIcon className="size-7" />
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full ring-1 ring-inset ring-primary/10"
          />
        </span>
        <div className="flex flex-col gap-2">
          <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
            Your logbook is empty
          </h2>
          <p className="mx-auto max-w-sm text-sm text-muted-foreground">
            Log your first operative case to begin building your surgical
            record. KPIs and charts populate as you go.
          </p>
        </div>
        <Link
          to="/logbook"
          data-ocid="dashboard.log_first_case_button"
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-smooth hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Log your first case
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </Card>
  );
}
