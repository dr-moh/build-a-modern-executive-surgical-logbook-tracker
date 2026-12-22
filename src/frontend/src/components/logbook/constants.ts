/** Shared vocabulary for the operative case logbook. */

import {
  EMERGENCY_ROLE_CODE,
  ROLE_CODING_OPTIONS,
  type RoleCodingOption,
} from "@/lib/institution-presets";

/** Standard procedure groups offered in the case form. */
export const PROCEDURE_GROUPS = [
  "Appendectomy",
  "Open Cholecystectomy",
  "Laparoscopic Cholecystectomy",
  "Exploratory Laparotomy / Bowel Resection",
  "Incision & Drainage / Debridement",
  "Thyroidectomy",
  "Hernia Repair",
  "Modified Radical Mastectomy",
  "Tube Thoracostomy",
  "Colostomy",
  "Orchidopexy / Orchidectomy",
  "Omental Patch Repair",
  "Circumcision",
  "Hydrocelectomy / PPV Ligation",
  "TVP / Urology",
  "Vascular",
  "Biliary Reconstruction",
  "Misc.",
] as const;

/** Involvement levels 1–4 with their role labels. */
export const INVOLVEMENT_LEVELS = [
  { value: 1n, label: "Surgeon", hint: "Primary operator" },
  { value: 2n, label: "1st Assistant", hint: "First assistant" },
  { value: 3n, label: "2nd Assistant", hint: "Second assistant" },
  { value: 4n, label: "Observer", hint: "Watched the procedure" },
] as const;

/**
 * Resolve the active institution's involvement role coding. The profile's
 * `roleLegend` is a `·`-separated legend such as
 * `1 Primary Surgeon · 2 First Assistant · 3 Second Assistant · 4 Observer · E Emergency`.
 * Each segment is parsed into a code plus label; when the legend is empty or
 * unparseable the universal default coding is used instead.
 */
export function resolveRoleCoding(
  roleLegend?: string | null,
): RoleCodingOption[] {
  const legend = (roleLegend ?? "").trim();
  if (!legend) return ROLE_CODING_OPTIONS;

  const parsed: RoleCodingOption[] = [];
  for (const segment of legend.split("·")) {
    const match = /^\s*([A-Za-z0-9]{1,3})\s+(.+?)\s*$/.exec(segment);
    if (!match) continue;
    const code = match[1];
    const label = match[2];
    if (code.toUpperCase() === EMERGENCY_ROLE_CODE) continue;
    const numeric = /^\d+$/.test(code) ? BigInt(code) : null;
    if (numeric === null) continue;
    parsed.push({
      value: numeric,
      code,
      label,
      hint: label,
    });
  }

  if (parsed.length === 0) return ROLE_CODING_OPTIONS;
  return parsed.sort((a, b) => Number(a.value - b.value));
}

/** Look up the role label for an involvement value within a coding set. */
export function roleLabelFor(
  involvement: bigint,
  coding: readonly RoleCodingOption[],
): string {
  const match = coding.find((option) => option.value === involvement);
  return match?.label ?? `Level ${involvement.toString()}`;
}

/** Clavien–Dindo complication grades. */
export const CLAVIEN_DINDO = [
  "Grade I",
  "Grade II",
  "Grade IIIa",
  "Grade IIIb",
  "Grade IVa",
  "Grade IVb",
  "Grade V",
] as const;

/** Quick-select outcome chips. */
export const OUTCOME_PRESETS = [
  "Stable",
  "Delayed Discharge",
  "Complication",
  "Death",
] as const;

/** Outcome strings that render with the emerald "stable" treatment. */
export function isStableOutcome(outcome: string): boolean {
  return outcome.trim().toLowerCase() === "stable";
}

/** Outcome strings that render with the crimson "adverse" treatment. */
export function isAdverseOutcome(outcome: string): boolean {
  const value = outcome.trim().toLowerCase();
  return (
    value.startsWith("complication") ||
    value === "death" ||
    value === "delayed discharge"
  );
}

/** Build the stored outcome string from a preset plus optional detail. */
export function composeOutcome(preset: string, detail: string): string {
  const trimmed = detail.trim();
  if (preset === "Complication" && trimmed) return `Complication — ${trimmed}`;
  if (preset === "Delayed Discharge" && trimmed)
    return `Delayed Discharge — ${trimmed}`;
  return preset;
}

/** Split a stored outcome back into its preset and detail parts. */
export function splitOutcome(outcome: string): {
  preset: string;
  detail: string;
} {
  const [head, ...rest] = outcome.split(" — ");
  const detail = rest.join(" — ");
  const preset = (OUTCOME_PRESETS as readonly string[]).includes(head)
    ? head
    : "Custom";
  return { preset, detail: preset === "Custom" ? outcome : detail };
}
