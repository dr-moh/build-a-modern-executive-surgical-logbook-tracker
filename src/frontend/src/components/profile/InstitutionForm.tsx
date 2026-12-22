import type { InstitutionProfileInput } from "@/backend";
import { PresetSelector } from "@/components/profile/PresetSelector";
import { ProfileField } from "@/components/profile/ProfileField";
import { RoleCodingEditor } from "@/components/profile/RoleCodingEditor";
import { RotationEditor } from "@/components/profile/RotationEditor";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TRAINING_LEVELS } from "@/lib/constants";
import {
  DATE_FORMAT_OPTIONS,
  PAGE_SIZE_OPTIONS,
  type PresetId,
  applyPreset,
} from "@/lib/institution-presets";
import { cn } from "@/lib/utils";
import { Building2, GraduationCap, ShieldCheck, UserRound } from "lucide-react";

/** Field-level inline validation messages keyed by input name. */
export type InstitutionFormErrors = Partial<
  Record<"universityName" | "residentName", string>
>;

interface InstitutionFormProps {
  draft: InstitutionProfileInput;
  onChange: (draft: InstitutionProfileInput) => void;
  preset: PresetId;
  onPresetChange: (preset: PresetId) => void;
  /** OCID namespace so onboarding and settings never collide. */
  ocidPrefix?: string;
  /** Compact single-column layout for the onboarding dialog. */
  compact?: boolean;
  /** Inline validation messages rendered beneath the matching field. */
  errors?: InstitutionFormErrors;
}

function Section({
  icon,
  title,
  description,
  children,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-xl border border-border bg-card/60 p-4 backdrop-blur-sm sm:p-5",
        className,
      )}
    >
      <header className="mb-4 flex items-start gap-2.5 border-b border-border/60 pb-3">
        <span className="mt-0.5 text-primary" aria-hidden="true">
          {icon}
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-sm font-semibold tracking-tight text-foreground">
            {title}
          </h3>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </header>
      {children}
    </section>
  );
}

/**
 * Shared institution setup form used by first-login onboarding and the
 * Profile & Institution Settings screen. Owns no state — the parent supplies
 * the draft and preset so both surfaces stay in sync.
 */
export function InstitutionForm({
  draft,
  onChange,
  preset,
  onPresetChange,
  ocidPrefix = "profile",
  compact = false,
  errors,
}: InstitutionFormProps) {
  const update = <K extends keyof InstitutionProfileInput>(
    key: K,
    value: InstitutionProfileInput[K],
  ) => onChange({ ...draft, [key]: value });

  const handlePreset = (id: PresetId) => {
    onPresetChange(id);
    onChange(applyPreset(draft, id));
  };

  const grid = compact ? "grid gap-4" : "grid gap-4 sm:grid-cols-2";

  return (
    <div className="grid gap-4">
      <Section
        icon={<GraduationCap className="size-4" />}
        title="Institutional preset"
        description="Load a starting template, then adjust any field below."
      >
        <PresetSelector
          value={preset}
          onSelect={handlePreset}
          ocidPrefix={ocidPrefix}
        />
      </Section>

      <Section
        icon={<Building2 className="size-4" />}
        title="Institution"
        description="Country, training program and the hospital that heads every page."
      >
        <div className={grid}>
          <ProfileField
            id={`${ocidPrefix}-country`}
            label="Country"
            value={draft.country}
            onChange={(value) => update("country", value)}
            placeholder="e.g. Ethiopia"
            ocid={`${ocidPrefix}.country_input`}
          />
          <ProfileField
            id={`${ocidPrefix}-university`}
            label="University / training program"
            value={draft.universityName}
            onChange={(value) => update("universityName", value)}
            placeholder="e.g. University of Nairobi"
            ocid={`${ocidPrefix}.university_input`}
            required
            error={errors?.universityName}
          />
          <ProfileField
            id={`${ocidPrefix}-hospital`}
            label="Primary hospital / medical center"
            value={draft.primaryHospital}
            onChange={(value) => update("primaryHospital", value)}
            placeholder="e.g. Kenyatta National Hospital"
            ocid={`${ocidPrefix}.hospital_input`}
          />
          <ProfileField
            id={`${ocidPrefix}-secondary`}
            label="Secondary / bilingual header line"
            hint="Optional"
            value={draft.secondaryHeader}
            onChange={(value) => update("secondaryHeader", value)}
            placeholder="Prints only when entered"
            ocid={`${ocidPrefix}.secondary_input`}
          />
        </div>
      </Section>

      <Section
        icon={<UserRound className="size-4" />}
        title="Trainee identity"
        description="Appears on every printed logbook page."
      >
        <div className={grid}>
          <ProfileField
            id={`${ocidPrefix}-name`}
            label="Trainee name"
            value={draft.residentName}
            onChange={(value) => update("residentName", value)}
            placeholder="e.g. Dr. A. Bekele"
            ocid={`${ocidPrefix}.name_input`}
            autoFocus={compact}
            error={errors?.residentName}
            className={compact ? undefined : "sm:col-span-2"}
          />
          <ProfileField
            id={`${ocidPrefix}-id`}
            label="Trainee / registration ID"
            value={draft.residentIdNo}
            onChange={(value) => update("residentIdNo", value)}
            placeholder="e.g. GS/1234/25"
            mono
            ocid={`${ocidPrefix}.id_input`}
          />
          <ProfileField
            id={`${ocidPrefix}-specialty`}
            label="Specialty / department"
            value={draft.specialty}
            onChange={(value) => update("specialty", value)}
            placeholder="e.g. General Surgery"
            ocid={`${ocidPrefix}.specialty_input`}
          />
          <div className="grid gap-1.5">
            <Label
              htmlFor={`${ocidPrefix}-level`}
              className="micro-label text-foreground/80"
            >
              Training level
            </Label>
            <Select
              value={draft.pgyLevel}
              onValueChange={(value) => update("pgyLevel", value)}
            >
              <SelectTrigger
                id={`${ocidPrefix}-level`}
                data-ocid={`${ocidPrefix}.level_select`}
                className="h-10 w-full border-border bg-background/60"
              >
                <SelectValue placeholder="Select training level" />
              </SelectTrigger>
              <SelectContent>
                {TRAINING_LEVELS.map((level) => (
                  <SelectItem key={level} value={level}>
                    {level}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <ProfileField
            id={`${ocidPrefix}-year`}
            label="Academic year"
            value={draft.academicYear}
            onChange={(value) => update("academicYear", value)}
            placeholder="e.g. 2025/2026"
            mono
            ocid={`${ocidPrefix}.year_input`}
          />
        </div>
      </Section>

      <Section
        icon={<Building2 className="size-4" />}
        title="Rotation hospitals"
        description="Hospitals and specialities you rotate through this academic year."
      >
        <RotationEditor
          rotations={draft.rotations}
          onChange={(rotations) => update("rotations", rotations)}
          ocidPrefix={ocidPrefix}
        />
      </Section>

      <Section
        icon={<ShieldCheck className="size-4" />}
        title="Print format & role coding"
        description="Drives printed cover pages, consolidation sheets and case logs."
      >
        <div className="grid gap-4">
          <div className={compact ? "grid gap-4" : "grid gap-4 sm:grid-cols-2"}>
            <div className="grid gap-1.5">
              <Label
                htmlFor={`${ocidPrefix}-date-format`}
                className="micro-label text-foreground/80"
              >
                Date format
              </Label>
              <Select
                value={draft.dateFormat}
                onValueChange={(value) =>
                  update(
                    "dateFormat",
                    value as InstitutionProfileInput["dateFormat"],
                  )
                }
              >
                <SelectTrigger
                  id={`${ocidPrefix}-date-format`}
                  data-ocid={`${ocidPrefix}.date_format_select`}
                  className="h-10 w-full border-border bg-background/60"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DATE_FORMAT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label
                htmlFor={`${ocidPrefix}-page-size`}
                className="micro-label text-foreground/80"
              >
                Page size
              </Label>
              <Select
                value={draft.pageSize}
                onValueChange={(value) =>
                  update(
                    "pageSize",
                    value as InstitutionProfileInput["pageSize"],
                  )
                }
              >
                <SelectTrigger
                  id={`${ocidPrefix}-page-size`}
                  data-ocid={`${ocidPrefix}.page_size_select`}
                  className="h-10 w-full border-border bg-background/60"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAGE_SIZE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <RoleCodingEditor
            legend={draft.roleLegend}
            onChange={(value) => update("roleLegend", value)}
            ocidPrefix={ocidPrefix}
          />
        </div>
      </Section>
    </div>
  );
}
