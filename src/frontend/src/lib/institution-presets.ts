import type {
  DateFormat,
  InstitutionProfile,
  InstitutionProfileInput,
  PageSize,
  RotationHospital,
} from "@/backend";

/**
 * Institutional presets offered in the setup form and profile settings.
 * `Blank / Custom` is the default so no institution is assumed.
 */
export type PresetId = "custom" | "aau" | "acgme" | "uk";

export interface InstitutionPreset {
  id: PresetId;
  label: string;
  region: string;
  description: string;
  /** Fields applied when the preset is chosen. */
  values: Pick<
    InstitutionProfileInput,
    | "country"
    | "universityName"
    | "primaryHospital"
    | "secondaryHeader"
    | "specialty"
    | "pgyLevel"
    | "academicYear"
    | "dateFormat"
    | "pageSize"
    | "roleLegend"
    | "rotations"
  >;
}

function rotations(names: string[], speciality: string): RotationHospital[] {
  return names.map((name, index) => ({
    id: BigInt(index + 1),
    name,
    speciality,
  }));
}

const DEFAULT_ROLE_LEGEND =
  "1 Primary Surgeon · 2 First Assistant · 3 Second Assistant · 4 Observer · E Emergency";

export const INSTITUTION_PRESETS: InstitutionPreset[] = [
  {
    id: "custom",
    label: "Blank / Custom",
    region: "Any institution",
    description:
      "Start from a clean slate and enter your own university, hospital and rotations.",
    values: {
      country: "",
      universityName: "",
      primaryHospital: "",
      secondaryHeader: "",
      specialty: "General Surgery",
      pgyLevel: "PGY-1",
      academicYear: "",
      dateFormat: "DMY" as DateFormat,
      pageSize: "A4" as PageSize,
      roleLegend: DEFAULT_ROLE_LEGEND,
      rotations: [],
    },
  },
  {
    id: "aau",
    label: "Addis Ababa University (AAU / TASH)",
    region: "Ethiopia",
    description:
      "Ten-column operative schema with bilingual header line and TASH rotation sites.",
    values: {
      country: "Ethiopia",
      universityName: "Addis Ababa University",
      primaryHospital: "Tikur Anbessa Specialized Hospital",
      secondaryHeader: "የአዲስ አበባ ዩኒቨርሲቲ",
      specialty: "General Surgery",
      pgyLevel: "PGY-2",
      academicYear: "",
      dateFormat: "DMY" as DateFormat,
      pageSize: "A4" as PageSize,
      roleLegend: DEFAULT_ROLE_LEGEND,
      rotations: rotations(
        [
          "TASH — GI & Endocrine",
          "TASH — General Surgery",
          "Menelik II Referral Hospital",
          "Zewditu Memorial Hospital",
          "St. Peter's Specialized Hospital",
        ],
        "General Surgery",
      ),
    },
  },
  {
    id: "acgme",
    label: "ACGME / US Residency",
    region: "United States",
    description:
      "US residency format with MM/DD/YYYY dates, US Letter pages and ACGME role coding.",
    values: {
      country: "United States",
      universityName: "",
      primaryHospital: "",
      secondaryHeader: "",
      specialty: "General Surgery",
      pgyLevel: "PGY-1",
      academicYear: "",
      dateFormat: "MDY" as DateFormat,
      pageSize: "Letter" as PageSize,
      roleLegend:
        "PGY level · Primary Surgeon · First Assistant · Second Assistant · Observer",
      rotations: [],
    },
  },
  {
    id: "uk",
    label: "UK / Commonwealth Surgical Logbook",
    region: "United Kingdom",
    description:
      "ISCP-style logbook with DD/MM/YYYY dates, A4 pages and P/A/S/O role coding.",
    values: {
      country: "United Kingdom",
      universityName: "",
      primaryHospital: "",
      secondaryHeader: "",
      specialty: "General Surgery",
      pgyLevel: "Registrar",
      academicYear: "",
      dateFormat: "DMY" as DateFormat,
      pageSize: "A4" as PageSize,
      roleLegend: "P Primary · A Assistant · S Supervised · O Observed",
      rotations: [],
    },
  },
];

export function getPreset(id: PresetId): InstitutionPreset {
  return (
    INSTITUTION_PRESETS.find((preset) => preset.id === id) ??
    INSTITUTION_PRESETS[0]
  );
}

/** A blank institution draft with neutral defaults. */
export function blankInstitutionInput(): InstitutionProfileInput {
  return { ...getPreset("custom").values, residentName: "", residentIdNo: "" };
}

/** Convert a saved institution profile into an editable input draft. */
export function institutionToInput(
  profile: InstitutionProfile,
): InstitutionProfileInput {
  return {
    country: profile.country,
    universityName: profile.universityName,
    primaryHospital: profile.primaryHospital,
    secondaryHeader: profile.secondaryHeader,
    residentName: profile.residentName,
    residentIdNo: profile.residentIdNo,
    specialty: profile.specialty,
    pgyLevel: profile.pgyLevel,
    academicYear: profile.academicYear,
    dateFormat: profile.dateFormat,
    pageSize: profile.pageSize,
    roleLegend: profile.roleLegend,
    rotations: profile.rotations,
  };
}

/** Apply a preset's values onto an existing draft, keeping identity fields. */
export function applyPreset(
  draft: InstitutionProfileInput,
  presetId: PresetId,
): InstitutionProfileInput {
  const preset = getPreset(presetId);
  return {
    ...draft,
    ...preset.values,
    residentName: draft.residentName,
    residentIdNo: draft.residentIdNo,
  };
}

/** Date-format options reused by the setup form and settings screen. */
export const DATE_FORMAT_OPTIONS: { value: DateFormat; label: string }[] = [
  { value: "DMY" as DateFormat, label: "DD/MM/YYYY" },
  { value: "MDY" as DateFormat, label: "MM/DD/YYYY" },
];

/** Page-size options reused by the setup form and settings screen. */
export const PAGE_SIZE_OPTIONS: { value: PageSize; label: string }[] = [
  { value: "A4" as PageSize, label: "A4" },
  { value: "Letter" as PageSize, label: "US Letter" },
];

/** Customizable involvement role coding applied to case entry and prints. */
export interface RoleCodingOption {
  value: bigint;
  code: string;
  label: string;
  hint: string;
}

export const ROLE_CODING_OPTIONS: RoleCodingOption[] = [
  { value: 1n, code: "1", label: "Primary Surgeon", hint: "Primary operator" },
  { value: 2n, code: "2", label: "First Assistant", hint: "First assistant" },
  { value: 3n, code: "3", label: "Second Assistant", hint: "Second assistant" },
  { value: 4n, code: "4", label: "Observer", hint: "Watched the procedure" },
];

/** Emergency role code appended to the legend. */
export const EMERGENCY_ROLE_CODE = "E";
