import type { InstitutionProfileInput } from "@/backend";
import { useInstitution } from "@/components/InstitutionProvider";
import { InstitutionForm } from "@/components/profile/InstitutionForm";
import { InstitutionProfilesSection } from "@/components/profile/InstitutionProfilesSection";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCreateInstitutionProfile,
  useUpdateInstitutionProfile,
} from "@/hooks/useQueries";
import {
  type PresetId,
  blankInstitutionInput,
  institutionToInput,
} from "@/lib/institution-presets";
import { cn } from "@/lib/utils";
import { CheckCircle2, Save } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Draft = InstitutionProfileInput;

export default function ProfilePage() {
  const { active, isLoading, isFetched } = useInstitution();
  const createProfile = useCreateInstitutionProfile();
  const updateProfile = useUpdateInstitutionProfile();

  const [draft, setDraft] = useState<Draft>(blankInstitutionInput);
  const [preset, setPreset] = useState<PresetId>("custom");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const initialized = useRef(false);

  // One-time initialization from the active profile (or a blank draft).
  useEffect(() => {
    if (initialized.current || !isFetched || isLoading) return;
    initialized.current = true;
    setDraft(active ? institutionToInput(active) : blankInstitutionInput());
  }, [isFetched, isLoading, active]);

  const handleChange = (next: Draft) => {
    setDraft(next);
    setSaved(false);
  };

  const handlePresetChange = (next: PresetId) => {
    setPreset(next);
    setSaved(false);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.residentName.trim()) {
      setError("Enter your full name before saving.");
      return;
    }
    if (!draft.universityName.trim()) {
      setError("Enter your university or training program.");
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

    const onResult = (result: { __kind__: "ok" } | { __kind__: "err" }) => {
      if (result.__kind__ === "ok") {
        setSaved(true);
        setError(null);
      } else {
        setError("Could not save this profile. Please try again.");
      }
    };

    if (active) {
      updateProfile.mutate(
        { id: active.id, input },
        {
          onSuccess: onResult,
          onError: () =>
            setError("Could not save this profile. Please try again."),
        },
      );
    } else {
      createProfile.mutate(input, {
        onSuccess: onResult,
        onError: () =>
          setError("Could not save this profile. Please try again."),
      });
    }
  };

  const isPending = createProfile.isPending || updateProfile.isPending;

  if (isLoading || !isFetched) {
    return <ProfileSkeleton />;
  }

  return (
    <div className="mx-auto w-full max-w-4xl" data-ocid="profile.page">
      <header className="mb-6">
        <p className="micro-label text-primary">Settings</p>
        <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Profile &amp; Institution Settings
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
          Your identity, university and rotation hospitals. The active profile
          drives every dashboard, logbook, consolidation sheet and printed
          header.
        </p>
      </header>

      <div className="mb-5">
        <InstitutionProfilesSection />
      </div>

      <form onSubmit={handleSubmit} className="grid gap-5">
        <InstitutionForm
          draft={draft}
          onChange={handleChange}
          preset={preset}
          onPresetChange={handlePresetChange}
          ocidPrefix="profile"
        />

        <div className="sticky bottom-4 z-10 flex flex-col gap-3 rounded-xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between">
          <div className="min-h-5 text-sm">
            {error ? (
              <p
                role="alert"
                data-ocid="profile.error_state"
                className="text-destructive"
              >
                {error}
              </p>
            ) : saved ? (
              <p
                data-ocid="profile.success_state"
                className="flex items-center gap-1.5 text-success"
              >
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Profile saved to your record.
              </p>
            ) : (
              <p className="text-muted-foreground">
                Changes are saved to your private record only.
              </p>
            )}
          </div>
          <Button
            type="submit"
            data-ocid="profile.save_button"
            disabled={isPending}
            className={cn(
              "shrink-0",
              saved && "bg-success text-success-foreground hover:bg-success/90",
            )}
          >
            {isPending ? (
              "Saving…"
            ) : saved ? (
              <>
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Saved
              </>
            ) : (
              <>
                <Save className="size-4" aria-hidden="true" />
                {active ? "Save profile" : "Create profile"}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

function ProfileSkeleton() {
  const rows = Array.from({ length: 4 }, (_, i) => `profile-skeleton-${i}`);
  return (
    <div className="mx-auto w-full max-w-4xl" data-ocid="profile.loading_state">
      <Skeleton className="mb-2 h-3 w-24" />
      <Skeleton className="mb-6 h-8 w-72" />
      <div className="grid gap-5">
        {rows.map((id) => (
          <Skeleton key={id} className="h-40 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}
