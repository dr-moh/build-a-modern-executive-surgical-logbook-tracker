import type { InvolvementDatum } from "@/components/dashboard/dashboard-data";
import { Card } from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { formatCount } from "@/lib/format";
import { Cell, Pie, PieChart } from "recharts";

const chartConfig = {
  cases: { label: "Cases" },
  primary: { label: "Primary Surgeon", color: "oklch(var(--chart-1))" },
  firstAssistant: { label: "First Assistant", color: "oklch(var(--success))" },
  secondAssistant: {
    label: "Second Assistant",
    color: "oklch(var(--chart-3))",
  },
  observer: { label: "Observer", color: "oklch(var(--chart-4))" },
} satisfies ChartConfig;

/** Accent-restricted palette: gold, emerald, crimson, then a neutral slate. */
const LEVEL_COLOR: Record<number, string> = {
  1: "oklch(var(--chart-1))",
  2: "oklch(var(--success))",
  3: "oklch(var(--chart-3))",
  4: "oklch(var(--chart-4))",
};

const GLASS_TOOLTIP =
  "rounded-lg border border-border/70 bg-popover/80 px-3 py-2 font-mono text-[0.7rem] text-popover-foreground shadow-2xl backdrop-blur-md";

export function InvolvementChart({ data }: { data: InvolvementDatum[] }) {
  const total = data.reduce((sum, datum) => sum + datum.cases, 0);

  return (
    <Card
      data-ocid="dashboard.involvement_chart"
      className="gap-0 rounded-lg border-border py-0 shadow-none"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-sm font-semibold tracking-tight text-foreground">
            Involvement Mix
          </h2>
          <p className="micro-label">Your role across every case</p>
        </div>
        <span className="nums-tabular font-mono text-[0.7rem] text-muted-foreground">
          {formatCount(total)} total
        </span>
      </div>
      <div className="grid gap-5 p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
        <div className="relative mx-auto">
          <ChartContainer
            config={chartConfig}
            className="aspect-square h-[168px] w-[168px]"
          >
            <PieChart>
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    nameKey="label"
                    hideLabel
                    className={GLASS_TOOLTIP}
                    formatter={(value) => (
                      <span className="nums-tabular font-mono text-foreground">
                        {formatCount(Number(value))} cases
                      </span>
                    )}
                  />
                }
              />
              <Pie
                data={data}
                dataKey="cases"
                nameKey="label"
                innerRadius={54}
                outerRadius={80}
                paddingAngle={2}
                strokeWidth={0}
              >
                {data.map((datum) => (
                  <Cell key={datum.level} fill={LEVEL_COLOR[datum.level]} />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="nums-tabular font-display text-2xl font-bold leading-none text-foreground">
              {formatCount(total)}
            </span>
            <span className="micro-label mt-1.5">Cases</span>
          </div>
        </div>
        <ul className="flex flex-col gap-2.5">
          {data.map((datum) => (
            <li
              key={datum.level}
              className="flex items-center justify-between gap-4 text-sm"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-[2px]"
                  style={{ backgroundColor: LEVEL_COLOR[datum.level] }}
                />
                <span className="truncate text-foreground">{datum.label}</span>
              </span>
              <span className="nums-tabular shrink-0 font-mono text-xs text-muted-foreground">
                {formatCount(datum.cases)}
                <span className="ml-1.5 text-foreground/50">
                  {datum.share}%
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
