import type { InstitutionProfile } from "@/backend";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ArrowLeftRight,
  Building2,
  GraduationCap,
  Loader2,
  Stethoscope,
} from "lucide-react";

interface InstitutionProfileCardProps {
  profile: InstitutionProfile;
  isActive: boolean;
  /** True while any profile switch is in flight. */
  isSwitching: boolean;
  /** True while this specific card's switch is in flight. */
  isThisSwitching: boolean;
  onSwitch: () => void;
  index: number;
}

function MetaRow({
  icon,
  label,
  value,
  mono,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 text-muted-foreground/70" aria-hidden="true">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="micro-label">{label}</p>
        <p
          className={cn(
            "mt-0.5 truncate text-sm text-foreground",
            mono && "nums-tabular font-mono text-[0.8125rem]",
          )}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

/**
 * A single institution profile card: university, primary hospital, specialty
 * and training level, an Active status indicator and a Switch Active Profile
 * action. The active card carries a gold hairline and emerald status dot.
 */
export function InstitutionProfileCard({
  profile,
  isActive,
  isSwitching,
  isThisSwitching,
  onSwitch,
  index,
}: InstitutionProfileCardProps) {
  const university = profile.universityName?.trim() || "Untitled institution";
  const hospital = profile.primaryHospital?.trim() || "No hospital set";
  const specialty = profile.specialty?.trim() || "Specialty not set";
  const level = profile.pgyLevel?.trim() || "—";

  return (
    <li
      data-ocid={`profile.institution.card.${index + 1}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border bg-card/80 backdrop-blur-sm transition-smooth",
        isActive
          ? "border-primary/50 shadow-[0_0_0_1px_oklch(var(--primary)/0.15)]"
          : "border-border hover:border-border/80 hover:bg-card",
      )}
    >
      {isActive ? (
        <div className="gold-rule" aria-hidden="true" />
      ) : (
        <div className="h-px w-full bg-border/60" aria-hidden="true" />
      )}

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-lg border",
                isActive
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-border bg-muted/40 text-muted-foreground",
              )}
              aria-hidden="true"
            >
              <Building2 className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold tracking-tight text-foreground">
                {university}
              </p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {hospital}
              </p>
            </div>
          </div>

          {isActive ? (
            <span
              data-ocid={`profile.institution.active_badge.${index + 1}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-success/40 bg-success/10 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-success"
            >
              <span
                className="size-1.5 rounded-full bg-success"
                aria-hidden="true"
              />
              Active
            </span>
          ) : (
            <span className="inline-flex shrink-0 items-center rounded-full border border-border px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Standby
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <MetaRow
            icon={<Stethoscope className="size-3.5" />}
            label="Specialty"
            value={specialty}
          />
          <MetaRow
            icon={<GraduationCap className="size-3.5" />}
            label="Training level"
            value={level}
            mono
          />
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/60 pt-3">
          <span className="nums-tabular font-mono text-[0.6875rem] text-muted-foreground">
            {profile.rotations.length} rotation
            {profile.rotations.length === 1 ? "" : "s"}
            {profile.academicYear ? ` · ${profile.academicYear}` : ""}
          </span>
          <Button
            type="button"
            size="sm"
            variant={isActive ? "outline" : "default"}
            disabled={isActive || isSwitching}
            onClick={onSwitch}
            data-ocid={`profile.institution.switch_button.${index + 1}`}
            className="rounded-lg"
          >
            {isThisSwitching ? (
              <>
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                Switching…
              </>
            ) : isActive ? (
              "Active profile"
            ) : (
              <>
                <ArrowLeftRight className="size-3.5" aria-hidden="true" />
                Switch Active Profile
              </>
            )}
          </Button>
        </div>
      </div>
    </li>
  );
}
