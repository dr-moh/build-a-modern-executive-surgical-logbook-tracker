import type { CaseRecord } from "@/backend";

/** Involvement levels 1–4 map to the four operative roles of the logbook. */
export const INVOLVEMENT_ROLES = [
  { level: 1, label: "Surgeon", short: "Surgeon" },
  { level: 2, label: "1st Assistant", short: "1st Asst" },
  { level: 3, label: "2nd Assistant", short: "2nd Asst" },
  { level: 4, label: "Observer", short: "Observer" },
] as const;

export type InvolvementLevel = (typeof INVOLVEMENT_ROLES)[number]["level"];

export interface DashboardStats {
  total: number;
  primary: number;
  firstAssistant: number;
  emergency: number;
  primaryPct: number;
  firstAssistantPct: number;
  emergencyPct: number;
}

export interface HospitalDatum {
  hospital: string;
  cases: number;
  /** Share of the resident's total case volume, rounded to a whole percent. */
  share: number;
}

export interface InvolvementDatum {
  level: InvolvementLevel;
  label: string;
  short: string;
  cases: number;
  /** Share of the resident's total case volume, rounded to a whole percent. */
  share: number;
}

function pct(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.round((part / whole) * 100);
}

/** Aggregate headline KPIs from the resident's case records. */
export function computeStats(cases: CaseRecord[]): DashboardStats {
  const total = cases.length;
  let primary = 0;
  let firstAssistant = 0;
  let emergency = 0;

  for (const record of cases) {
    const level = Number(record.involvement);
    if (level === 1) primary += 1;
    if (level === 2) firstAssistant += 1;
    if (record.emergency) emergency += 1;
  }

  return {
    total,
    primary,
    firstAssistant,
    emergency,
    primaryPct: pct(primary, total),
    firstAssistantPct: pct(firstAssistant, total),
    emergencyPct: pct(emergency, total),
  };
}

/** Case counts per hospital, resolved through the profile's rotation list. */
export function computeHospitalBreakdown(
  cases: CaseRecord[],
  rotations: { id: bigint; name: string }[],
): HospitalDatum[] {
  const nameById = new Map<string, string>();
  for (const rotation of rotations) {
    nameById.set(rotation.id.toString(), rotation.name);
  }

  const counts = new Map<string, number>();
  for (const record of cases) {
    const name =
      nameById.get(record.rotationId.toString())?.trim() || "Unassigned";
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }

  const total = cases.length;

  return Array.from(counts.entries())
    .map(([hospital, count]) => ({
      hospital,
      cases: count,
      share: pct(count, total),
    }))
    .sort((a, b) => b.cases - a.cases);
}

/** Case counts per involvement role, always returning all four levels. */
export function computeInvolvementBreakdown(
  cases: CaseRecord[],
): InvolvementDatum[] {
  const counts = new Map<number, number>();
  for (const record of cases) {
    const level = Number(record.involvement);
    counts.set(level, (counts.get(level) ?? 0) + 1);
  }

  const total = cases.length;

  return INVOLVEMENT_ROLES.map((role) => {
    const count = counts.get(role.level) ?? 0;
    return {
      level: role.level,
      label: role.label,
      short: role.short,
      cases: count,
      share: pct(count, total),
    };
  });
}

/** Most recent cases first, capped for the compact list. */
export function recentCases(cases: CaseRecord[], limit = 5): CaseRecord[] {
  return [...cases]
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return Number(b.seqNo - a.seqNo);
    })
    .slice(0, limit);
}
