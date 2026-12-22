import type { HospitalDatum } from "@/components/dashboard/dashboard-data";
import { Card } from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { formatCount } from "@/lib/format";
import { Bar, BarChart, XAxis, YAxis } from "recharts";

const chartConfig = {
  cases: { label: "Cases", color: "oklch(var(--chart-1))" },
} satisfies ChartConfig;

/** Glass tooltip surface shared by every dashboard chart. */
const GLASS_TOOLTIP =
  "rounded-lg border border-border/70 bg-popover/80 px-3 py-2 font-mono text-[0.7rem] text-popover-foreground shadow-2xl backdrop-blur-md";

export function HospitalChart({ data }: { data: HospitalDatum[] }) {
  const height = Math.max(180, data.length * 44 + 24);

  return (
    <Card
      data-ocid="dashboard.hospital_chart"
      className="gap-0 rounded-lg border-border py-0 shadow-none"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-sm font-semibold tracking-tight text-foreground">
            Cases by Hospital
          </h2>
          <p className="micro-label">Operative volume per rotation site</p>
        </div>
        <span className="nums-tabular font-mono text-[0.7rem] text-muted-foreground">
          {formatCount(data.length)} sites
        </span>
      </div>
      <div className="p-5">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto w-full"
          style={{ height }}
        >
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 0, right: 16, bottom: 0, left: 0 }}
            barCategoryGap={10}
          >
            <XAxis type="number" hide allowDecimals={false} />
            <YAxis
              type="category"
              dataKey="hospital"
              tickLine={false}
              axisLine={false}
              width={132}
              interval={0}
              tick={{ fontSize: 11 }}
              tickFormatter={(value: string) =>
                value.length > 22 ? `${value.slice(0, 21)}…` : value
              }
            />
            <ChartTooltip
              cursor={{ fill: "oklch(var(--muted) / 0.35)" }}
              content={
                <ChartTooltipContent
                  indicator="line"
                  className={GLASS_TOOLTIP}
                  formatter={(value) => (
                    <span className="nums-tabular font-mono text-foreground">
                      {formatCount(Number(value))} cases
                    </span>
                  )}
                />
              }
            />
            <Bar
              dataKey="cases"
              fill="oklch(var(--chart-1))"
              radius={[0, 3, 3, 0]}
              maxBarSize={22}
            />
          </BarChart>
        </ChartContainer>
      </div>
    </Card>
  );
}

export function HospitalLegend({ data }: { data: HospitalDatum[] }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {data.map((datum) => (
        <li
          key={datum.hospital}
          className="flex items-center justify-between gap-3 text-sm"
        >
          <span className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full bg-[oklch(var(--chart-1))]"
            />
            <span className="truncate text-foreground">{datum.hospital}</span>
          </span>
          <span className="nums-tabular shrink-0 font-mono text-xs text-muted-foreground">
            {formatCount(datum.cases)}
            <span className="ml-1.5 text-foreground/50">{datum.share}%</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
