import type {
  CaseRecord,
  DateFormat,
  PageSize,
  ResidentProfile,
} from "@/backend";

/** Which slice of the logbook the resident wants to print. */
export type PrintScope = "hospital" | "month" | "annual";

/** Resolved print request handed to the document renderer. */
export interface PrintSelection {
  scope: PrintScope;
  /** Rotation id for a single-hospital print, otherwise null. */
  rotationId: bigint | null;
  /** `YYYY-MM` month key for a month print, otherwise null. */
  monthKey: string | null;
  /** Include the Operative Pearls / Key Steps notes. */
  includePearls: boolean;
}

/** A hospital grouping with its cases, used by the document renderer. */
export interface HospitalGroup {
  rotationId: bigint;
  name: string;
  speciality: string;
  cases: CaseRecord[];
}

export interface PrintDocumentProps {
  profile: ResidentProfile | null;
  selection: PrintSelection;
  cases: CaseRecord[];
  groups: HospitalGroup[];
}

/**
 * Neutral fallback values so a document always renders a complete header
 * without assuming any particular institution.
 */
export const PROFILE_FALLBACK = {
  universityName: "TRAINING PROGRAM",
  primaryHospital: "PRIMARY HOSPITAL",
  residentName: "—",
  residentIdNo: "—",
  academicYear: "—",
} as const;

/** Default role legend used when the active profile supplies none. */
export const DEFAULT_ROLE_LEGEND =
  "1 Primary Surgeon · 2 First Assistant · 3 Second Assistant · 4 Observer · E Emergency";

/**
 * Optional secondary / bilingual header line for prints. It is only rendered
 * when the active institution profile supplies one.
 */
export function secondaryHeaderOf(profile: ResidentProfile | null): string {
  if (!profile) return "";
  const header = profile as ResidentProfile & { secondaryHeader?: string };
  return header.secondaryHeader?.trim() ?? "";
}

/** Active profile's date format, defaulting to DD/MM/YYYY. */
export function dateFormatOf(profile: ResidentProfile | null): DateFormat {
  const format = (profile as ResidentProfile & { dateFormat?: DateFormat })
    ?.dateFormat;
  return format ?? ("DMY" as DateFormat);
}

/** Active profile's page size, defaulting to A4. */
export function pageSizeOf(profile: ResidentProfile | null): PageSize {
  const size = (profile as ResidentProfile & { pageSize?: PageSize })?.pageSize;
  return size ?? ("A4" as PageSize);
}

/** Active profile's involvement role legend, with a neutral fallback. */
export function roleLegendOf(profile: ResidentProfile | null): string {
  const legend = (profile as ResidentProfile & { roleLegend?: string })
    ?.roleLegend;
  return legend?.trim() || DEFAULT_ROLE_LEGEND;
}
