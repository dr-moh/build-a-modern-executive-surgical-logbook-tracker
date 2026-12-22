import { useInstitution } from "@/components/InstitutionProvider";
import {
  HospitalChart,
  HospitalLegend,
} from "@/components/dashboard/HospitalChart";
import { InvolvementChart } from "@/components/dashboard/InvolvementChart";
import { KpiCard } from "@/components/dashboard/KpiCard";
import {
  EmptyCases,
  RecentCases,
  RecentCasesSkeleton,
} from "@/components/dashboard/RecentCases";
import {
  computeHospitalBreakdown,
  computeInvolvementBreakdown,
  computeStats,
  recentCases,
} from "@/components/dashboard/dashboard-data";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useListCases } from "@/hooks/useQueries";
import { formatCount } from "@/lib/format";
import { Activity, HeartPulse, Siren, Stethoscope } from "lucide-react";

function KpiSkeleton() {
  const ids = Array.from({ length: 4 }, (_, i) => `kpi-skeleton-${i}`);
  return (
    <>
      {ids.map((id) => (
        <Card
          key={id}
          className="gap-3 rounded-lg border-border p-5 shadow-none"
        >
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-9 w-16" />
          <Skeleton className="h-3 w-20" />
        </Card>
      ))}
    </>
  );
}

function ChartSkeleton() {
  return (
    <Card className="gap-0 rounded-lg border-border py-0 shadow-none">
      <div className="border-b border-border p-5">
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="p-5">
        <Skeleton className="h-[240px] w-full" />
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const { data: cases, isLoading: casesLoading } = useListCases();
  const { active } = useInstitution();

  const records = cases ?? [];
  const hasCases = records.length > 0;
  const stats = computeStats(records);
  const hospitalData = computeHospitalBreakdown(
    records,
    active?.rotations ?? [],
  );
  const involvementData = computeInvolvementBreakdown(records);
  const recent = recentCases(records, 5);

  return (
    <div data-ocid="dashboard.page" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="micro-label text-primary">Operative Overview</p>
        <p className="text-xs text-muted-foreground">
          {active?.specialty?.trim() || "Surgical record"}
          {active?.pgyLevel ? ` · ${active.pgyLevel}` : ""}
        </p>
      </div>

      {casesLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiSkeleton />
        </div>
      ) : (
        <section
          aria-label="Key performance indicators"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <KpiCard
            label="Total Cases"
            value={formatCount(stats.total)}
            caption="Logged this academic year"
            icon={Stethoscope}
            accent="gold"
            ocid="dashboard.kpi.total"
          />
          <KpiCard
            label="Primary Surgeon"
            value={formatCount(stats.primary)}
            caption={`${stats.primaryPct}% of all cases`}
            icon={Activity}
            accent="gold"
            ocid="dashboard.kpi.primary"
          />
          <KpiCard
            label="First Assistant"
            value={formatCount(stats.firstAssistant)}
            caption={`${stats.firstAssistantPct}% of all cases`}
            icon={HeartPulse}
            accent="emerald"
            ocid="dashboard.kpi.first_assistant"
          />
          <KpiCard
            label="Emergency Cases"
            value={formatCount(stats.emergency)}
            caption={`${stats.emergencyPct}% of all cases`}
            icon={Siren}
            accent="crimson"
            ocid="dashboard.kpi.emergency"
          />
        </section>
      )}

      {casesLoading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      ) : hasCases ? (
        <section
          aria-label="Case breakdown"
          className="grid grid-cols-1 gap-4 lg:grid-cols-2"
        >
          <HospitalChart data={hospitalData} />
          <InvolvementChart data={involvementData} />
        </section>
      ) : null}

      {casesLoading ? (
        <RecentCasesSkeleton />
      ) : hasCases ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <RecentCases cases={recent} />
          <Card className="gap-0 rounded-lg border-border py-0 shadow-none">
            <div className="flex flex-col gap-1 border-b border-border p-5">
              <h2 className="font-display text-base font-semibold tracking-tight text-foreground">
                Hospital Split
              </h2>
              <p className="text-xs text-muted-foreground">
                Volume per rotation site
              </p>
            </div>
            <div className="p-5">
              <HospitalLegend data={hospitalData} />
            </div>
          </Card>
        </div>
      ) : (
        <EmptyCases />
      )}
    </div>
  );
}
