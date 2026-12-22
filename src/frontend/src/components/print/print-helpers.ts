import type { CaseRecord, ResidentProfile } from "@/backend";
import { formatMonthKeyLong } from "@/lib/format";
import type { HospitalGroup, PrintSelection } from "./types";

/** Academic year label, e.g. `2025/2026`. */
export function academicYearLabel(profile: ResidentProfile | null): string {
  return profile?.academicYear?.trim() || "—";
}

/** Resolve the hospital name for a rotation id. */
export function hospitalNameFor(
  profile: ResidentProfile | null,
  rotationId: bigint,
): string {
  const rotation = profile?.rotations.find((item) => item.id === rotationId);
  return rotation?.name?.trim() || "Hospital";
}

/** Resolve the speciality for a rotation id. */
export function specialityFor(
  profile: ResidentProfile | null,
  rotationId: bigint,
): string {
  const rotation = profile?.rotations.find((item) => item.id === rotationId);
  return rotation?.speciality?.trim() || "";
}

/** Group cases by rotation, preserving the profile's rotation order. */
export function groupCasesByHospital(
  profile: ResidentProfile | null,
  cases: CaseRecord[],
): HospitalGroup[] {
  const rotations = profile?.rotations ?? [];
  const groups: HospitalGroup[] = [];

  for (const rotation of rotations) {
    const rotationCases = cases
      .filter((record) => record.rotationId === rotation.id)
      .sort(compareCases);
    if (rotationCases.length === 0) continue;
    groups.push({
      rotationId: rotation.id,
      name: rotation.name?.trim() || "Hospital",
      speciality: rotation.speciality?.trim() || "",
      cases: rotationCases,
    });
  }

  // Cases whose rotation is no longer in the profile still deserve a page.
  const known = new Set(rotations.map((rotation) => rotation.id.toString()));
  const orphans = cases
    .filter((record) => !known.has(record.rotationId.toString()))
    .sort(compareCases);
  if (orphans.length > 0) {
    groups.push({
      rotationId: orphans[0].rotationId,
      name: "Unassigned Rotation",
      speciality: "",
      cases: orphans,
    });
  }

  return groups;
}

/** Chronological order, then sequence number. */
export function compareCases(a: CaseRecord, b: CaseRecord): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1;
  return Number(a.seqNo - b.seqNo);
}

/** Distinct `YYYY-MM` month keys present in a case list, ascending. */
export function monthKeysOf(cases: CaseRecord[]): string[] {
  const keys = new Set<string>();
  for (const record of cases) {
    if (record.monthKey) keys.add(record.monthKey);
  }
  return Array.from(keys).sort();
}

/** Earliest and latest ISO dates in a case list. */
export function dateRangeOf(cases: CaseRecord[]): {
  from: string;
  to: string;
} {
  if (cases.length === 0) return { from: "", to: "" };
  const sorted = [...cases].sort(compareCases);
  return { from: sorted[0].date, to: sorted[sorted.length - 1].date };
}

/** Human label describing the current selection, for the chooser summary. */
export function selectionLabel(
  selection: PrintSelection,
  profile: ResidentProfile | null,
): string {
  if (selection.scope === "annual") {
    return `Full annual logbook · ${academicYearLabel(profile)}`;
  }
  if (selection.scope === "month" && selection.monthKey) {
    return `Month of ${formatMonthKeyLong(selection.monthKey)}`;
  }
  if (selection.scope === "hospital" && selection.rotationId !== null) {
    return hospitalNameFor(profile, selection.rotationId);
  }
  return "Select a scope to preview";
}
