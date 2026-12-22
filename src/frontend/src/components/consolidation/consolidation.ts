import type { CaseRecord } from "@/backend";
import { ROLE_CODING_OPTIONS } from "@/lib/institution-presets";

/** Involvement levels 1–4 map to the four tally columns of the sheet. */
export const INVOLVEMENT_LEVELS = [1, 2, 3, 4] as const;

export type InvolvementLevel = (typeof INVOLVEMENT_LEVELS)[number];

export interface ConsolidationRow {
  /** Procedure group label, e.g. "Laparotomy". */
  group: string;
  /** Counts indexed by involvement level 1–4. */
  counts: Record<InvolvementLevel, number>;
  total: number;
}

export interface ConsolidationSheet {
  rows: ConsolidationRow[];
  /** Column totals across every procedure group. */
  columnTotals: Record<InvolvementLevel, number>;
  grandTotal: number;
  caseCount: number;
}

/** A single involvement column header derived from the active role coding. */
export interface RoleColumn {
  level: InvolvementLevel;
  /** Short code shown in the column head, e.g. "1" or "P". */
  code: string;
  /** Full role label, e.g. "Primary Surgeon". */
  label: string;
}

function emptyCounts(): Record<InvolvementLevel, number> {
  return { 1: 0, 2: 0, 3: 0, 4: 0 };
}

function isLevel(value: number): value is InvolvementLevel {
  return value === 1 || value === 2 || value === 3 || value === 4;
}

/**
 * Tally cases into an Operation Consolidation Sheet, grouped by procedure
 * group and split across involvement levels 1–4. Rows are sorted
 * alphabetically by group; involvement outside 1–4 is ignored.
 */
export function buildConsolidationSheet(
  cases: CaseRecord[],
): ConsolidationSheet {
  const byGroup = new Map<string, Record<InvolvementLevel, number>>();

  for (const record of cases) {
    const level = Number(record.involvement);
    if (!isLevel(level)) continue;
    const group = record.procedureGroup.trim() || "Unspecified";
    const counts = byGroup.get(group) ?? emptyCounts();
    counts[level] += 1;
    byGroup.set(group, counts);
  }

  const rows: ConsolidationRow[] = Array.from(byGroup.entries())
    .map(([group, counts]) => ({
      group,
      counts,
      total: counts[1] + counts[2] + counts[3] + counts[4],
    }))
    .sort((a, b) => a.group.localeCompare(b.group));

  const columnTotals = emptyCounts();
  let grandTotal = 0;
  for (const row of rows) {
    for (const level of INVOLVEMENT_LEVELS) {
      columnTotals[level] += row.counts[level];
    }
    grandTotal += row.total;
  }

  return { rows, columnTotals, grandTotal, caseCount: grandTotal };
}

/** Filter cases belonging to a single rotation hospital. */
export function casesForRotation(
  cases: CaseRecord[],
  rotationId: bigint,
): CaseRecord[] {
  return cases.filter((record) => record.rotationId === rotationId);
}

/**
 * Derive the four involvement column headers from the active institution's
 * role legend. The legend is a `·`-separated list of `CODE Label` entries
 * (e.g. "P Primary · A Assistant · S Supervised · O Observed"); when a level
 * is missing or the legend is blank, the default numeric coding is used.
 */
export function roleColumnsFromLegend(
  legend: string | null | undefined,
): RoleColumn[] {
  const parsed = new Map<number, { code: string; label: string }>();
  const segments = (legend ?? "").split("·");

  for (const segment of segments) {
    const match = /^\s*([A-Za-z0-9]+)\s+(.+?)\s*$/.exec(segment);
    if (!match) continue;
    const [, code, label] = match;
    const option = ROLE_CODING_OPTIONS.find(
      (role) => role.code.toLowerCase() === code.toLowerCase(),
    );
    if (option) {
      parsed.set(Number(option.value), { code, label });
    }
  }

  return INVOLVEMENT_LEVELS.map((level) => {
    const fromLegend = parsed.get(level);
    if (fromLegend) return { level, ...fromLegend };
    const fallback = ROLE_CODING_OPTIONS.find(
      (role) => Number(role.value) === level,
    );
    return {
      level,
      code: fallback?.code ?? String(level),
      label: fallback?.label ?? `Level ${level}`,
    };
  });
}
