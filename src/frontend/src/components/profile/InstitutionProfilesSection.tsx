import type { InstitutionProfileInput } from "@/backend";
import { useInstitution } from "@/components/InstitutionProvider";
import { InstitutionProfileCard } from "@/components/profile/InstitutionProfileCard";
import { ProfileField } from "@/components/profile/ProfileField";
import { UpgradeProModal } from "@/components/profile/UpgradeProModal";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useCreateInstitutionProfile } from "@/hooks/useQueries";
import { TRAINING_LEVELS } from "@/lib/constants";
import { blankInstitutionInput } from "@/lib/institution-presets";
import { cn } from "@/lib/utils";
import {
  Building2,
  CheckCircle2,
  Layers,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";

const FREE_TIER_INCLUDES = [
  "Unlimited case logging",
  "Consolidation sheets",
  "Bulk import",
  "Printing",
];

/**
 * My Institutions & Profiles — the profile switcher inside Profile &
 * Institution Settings. Lists saved institution profiles as cards, switches the
 * whole workspace to the active one, and gates additional profiles behind Pro.
 */
export function InstitutionProfilesSection() {
  const {
    profiles,
    active,
    isLoading,
    isFetched,
    isPro,
    switchProfile,
    isSwitching,
  } = useInstitution();
  const createProfile = useCreateInstitutionProfile();

  const [pendingSwitchId, setPendingSwitchId] = useState<bigint | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [draft, setDraft] = useState<InstitutionProfileInput>(
    blankInstitutionInput,
  );
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState(false);

  // Clear the per-card spinner once the switch mutation settles.
  useEffect(() => {
    if (!isSwitching) setPendingSwitchId(null);
  }, [isSwitching]);

  const handleSwitch = (id: bigint) => {
    setPendingSwitchId(id);
    switchProfile(id);
  };

  const handleAddClick = () => {
    if (isPro) {
      setDraft(blankInstitutionInput());
      setError(null);
      setCreated(false);
      setAddOpen(true);
    } else {
      setUpgradeOpen(true);
    }
  };

  const handleUpgradeAddProfile = () => {
    setUpgradeOpen(false);
    setDraft(blankInstitutionInput());
    setError(null);
    setCreated(false);
    setAddOpen(true);
  };

  const update = <K extends keyof InstitutionProfileInput>(
    key: K,
    value: InstitutionProfileInput[K],
  ) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setCreated(false);
  };

  const handleCreate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.residentName.trim()) {
      setError("Enter your full name for this profile.");
      return;
    }
    if (!draft.universityName.trim()) {
      setError("Enter the university or training program.");
      return;
    }
    setError(null);
    const input: InstitutionProfileInput = {
      ...draft,
      residentName: draft.residentName.trim(),
      residentIdNo: draft.residentIdNo.trim(),
      universityName: draft.universityName.trim(),
      primaryHospital: draft.primaryHospital.trim(),
      secondaryHeader: draft.secondaryHeader.trim(),
      academicYear: draft.academicYear.trim(),
    };
    createProfile.mutate(input, {
      onSuccess: (result) => {
        if (result.__kind__ === "ok") {
          setCreated(true);
          setAddOpen(false);
        } else if (result.err.__kind__ === "proRequired") {
          setAddOpen(false);
          setUpgradeOpen(true);
        } else {
          setError(
            "Could not create this profile. Check the fields and retry.",
          );
        }
      },
      onError: () =>
        setError("Could not create this profile. Please try again."),
    });
  };

  const showSkeleton = isLoading || !isFetched;

  return (
    <section
      data-ocid="profile.institutions.section"
      className="rounded-xl border border-border bg-card/80 shadow-none backdrop-blur-sm"
    >
      <header className="flex flex-col gap-3 border-b border-border/70 p-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Layers className="size-4 text-primary" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold tracking-tight text-foreground">
              My Institutions &amp; Profiles
            </h2>
          </div>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            The active profile scopes the whole workspace — dashboard, logbook,
            consolidation sheets, attachments and printed headers.
          </p>
        </div>
        <span
          className={cn(
            "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.12em]",
            isPro
              ? "border-primary/40 bg-primary/10 text-primary"
              : "border-border bg-muted/30 text-muted-foreground",
          )}
          data-ocid="profile.institutions.plan_badge"
        >
          {isPro ? (
            <Sparkles className="size-3" aria-hidden="true" />
          ) : (
            <ShieldCheck className="size-3" aria-hidden="true" />
          )}
          {isPro ? "Pro plan" : "Free tier"}
        </span>
      </header>

      <div className="p-5">
        {showSkeleton ? (
          <ProfileCardsSkeleton />
        ) : profiles.length === 0 ? (
          <EmptyState />
        ) : (
          <ul
            className="grid gap-3 sm:grid-cols-2"
            data-ocid="profile.institutions.list"
          >
            {profiles.map((profile, index) => (
              <InstitutionProfileCard
                key={profile.id.toString()}
                profile={profile}
                index={index}
                isActive={profile.id === active?.id}
                isSwitching={isSwitching}
                isThisSwitching={pendingSwitchId === profile.id}
                onSwitch={() => handleSwitch(profile.id)}
              />
            ))}
          </ul>
        )}

        {created ? (
          <p
            data-ocid="profile.institutions.success_state"
            className="mt-4 flex items-center gap-1.5 text-sm text-success"
          >
            <CheckCircle2 className="size-4" aria-hidden="true" />
            Institution profile created and set active.
          </p>
        ) : null}

        <div className="mt-4 flex flex-col gap-3 rounded-lg border border-dashed border-border bg-muted/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">
              {isPro
                ? "Add another institution or fellowship profile"
                : "Free tier: one full institution profile"}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {isPro
                ? "Each profile keeps its own isolated logbook and prints."
                : `Includes ${FREE_TIER_INCLUDES.join(", ")}. Pro unlocks unlimited profiles.`}
            </p>
          </div>
          <Button
            type="button"
            variant={isPro ? "default" : "outline"}
            onClick={handleAddClick}
            data-ocid="profile.institutions.add_button"
            className="shrink-0 rounded-lg"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add Another Institution Profile (Pro)
          </Button>
        </div>
      </div>

      <UpgradeProModal
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        isPro={isPro}
        onAddProfile={handleUpgradeAddProfile}
      />

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent
          data-ocid="profile.institutions.add_modal"
          className="max-h-[90vh] max-w-lg overflow-y-auto border-border bg-card"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-lg tracking-tight">
              New institution profile
            </DialogTitle>
            <DialogDescription>
              Create a separate profile for another institution or fellowship.
              Its logbook stays fully isolated from your other profiles.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreate} className="grid gap-4">
            <ProfileField
              id="add-name"
              label="Trainee name"
              value={draft.residentName}
              onChange={(value) => update("residentName", value)}
              placeholder="e.g. Dr. A. Bekele"
              ocid="profile.institutions.name_input"
              required
              autoFocus
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ProfileField
                id="add-id"
                label="Trainee / registration ID"
                value={draft.residentIdNo}
                onChange={(value) => update("residentIdNo", value)}
                placeholder="e.g. GS/1234/25"
                mono
                ocid="profile.institutions.id_input"
              />
              <ProfileField
                id="add-country"
                label="Country"
                value={draft.country}
                onChange={(value) => update("country", value)}
                placeholder="e.g. Ethiopia"
                ocid="profile.institutions.country_input"
              />
            </div>
            <ProfileField
              id="add-university"
              label="University / training program"
              value={draft.universityName}
              onChange={(value) => update("universityName", value)}
              placeholder="e.g. University of Nairobi"
              ocid="profile.institutions.university_input"
              required
            />
            <ProfileField
              id="add-hospital"
              label="Primary hospital / medical center"
              value={draft.primaryHospital}
              onChange={(value) => update("primaryHospital", value)}
              placeholder="e.g. Kenyatta National Hospital"
              ocid="profile.institutions.hospital_input"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ProfileField
                id="add-specialty"
                label="Specialty / department"
                value={draft.specialty}
                onChange={(value) => update("specialty", value)}
                placeholder="e.g. General Surgery"
                ocid="profile.institutions.specialty_input"
              />
              <ProfileField
                id="add-level"
                label="Training level"
                value={draft.pgyLevel}
                onChange={(value) => update("pgyLevel", value)}
                placeholder={TRAINING_LEVELS[0]}
                mono
                ocid="profile.institutions.level_input"
              />
            </div>

            {error ? (
              <p
                role="alert"
                data-ocid="profile.institutions.error_state"
                className="text-sm text-destructive"
              >
                {error}
              </p>
            ) : null}

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setAddOpen(false)}
                data-ocid="profile.institutions.cancel_button"
                className="rounded-lg"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createProfile.isPending}
                data-ocid="profile.institutions.create_button"
                className="rounded-lg"
              >
                <Building2 className="size-4" aria-hidden="true" />
                {createProfile.isPending ? "Creating…" : "Create profile"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function ProfileCardsSkeleton() {
  const ids = Array.from({ length: 2 }, (_, i) => `institution-skeleton-${i}`);
  return (
    <div
      className="grid gap-3 sm:grid-cols-2"
      data-ocid="profile.institutions.loading_state"
    >
      {ids.map((id) => (
        <div
          key={id}
          className="flex flex-col gap-4 rounded-xl border border-border bg-card/60 p-4"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="size-9 rounded-lg" />
            <div className="grid flex-1 gap-1.5">
              <Skeleton className="h-3.5 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
          <Skeleton className="h-8 w-40 self-end" />
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div
      data-ocid="profile.institutions.empty_state"
      className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-muted/10 px-6 py-10 text-center"
    >
      <span
        className="flex size-12 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary"
        aria-hidden="true"
      >
        <Building2 className="size-5" />
      </span>
      <div>
        <p className="font-display text-sm font-semibold text-foreground">
          No institution profiles yet
        </p>
        <p className="mt-1 max-w-sm text-xs text-muted-foreground">
          Complete the setup form below to create your first institution
          profile. It becomes your active workspace immediately.
        </p>
      </div>
    </div>
  );
}
