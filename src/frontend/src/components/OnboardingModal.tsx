import type { InstitutionProfileInput } from "@/backend";
import { Crest } from "@/components/Brand";
import { useInstitution } from "@/components/InstitutionProvider";
import {
  InstitutionForm,
  type InstitutionFormErrors,
} from "@/components/profile/InstitutionForm";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCreateInstitutionProfile } from "@/hooks/useQueries";
import {
  type PresetId,
  blankInstitutionInput,
} from "@/lib/institution-presets";
import { useEffect, useState } from "react";

/**
 * First-sign-in onboarding. Appears only when the caller has no institution
 * profile yet, and creates the first profile from a neutral draft via the
 * shared institution setup form. Only the university name is required — a
 * trainee can finish with just that, or by choosing an institutional preset.
 */
export function OnboardingModal() {
  const { needsSetup } = useInstitution();
  const createProfile = useCreateInstitutionProfile();
  const [draft, setDraft] = useState<InstitutionProfileInput>(
    blankInstitutionInput,
  );
  const [preset, setPreset] = useState<PresetId>("custom");
  const [errors, setErrors] = useState<InstitutionFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const open = needsSetup;

  useEffect(() => {
    if (open) {
      setDraft(blankInstitutionInput());
      setPreset("custom");
      setErrors({});
      setFormError(null);
    }
  }, [open]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.universityName.trim()) {
      setErrors({
        universityName:
          "Enter your university or training program to continue.",
      });
      setFormError(null);
      return;
    }
    setErrors({});
    setFormError(null);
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
        if (result.__kind__ === "err") {
          setFormError("Could not save your profile. Please try again.");
        }
      },
      onError: () =>
        setFormError("Could not save your profile. Please try again."),
    });
  };

  return (
    <Dialog open={open}>
      <DialogContent
        data-ocid="onboarding.modal"
        showCloseButton={false}
        className="max-h-[92vh] max-w-2xl gap-0 overflow-y-auto border-border bg-card p-0"
        onEscapeKeyDown={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader className="items-center gap-2 border-b border-border/70 px-5 pb-4 pt-6 text-center sm:items-center sm:text-center">
          <Crest size={56} className="mb-1 ring-2 ring-primary/40" />
          <p className="micro-label text-primary">First login</p>
          <DialogTitle className="font-display text-xl tracking-tight">
            Set up your logbook
          </DialogTitle>
          <DialogDescription className="max-w-md">
            Name your university or pick a preset to begin. Every field stays
            editable later in Profile &amp; Institution Settings.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid gap-4 px-5 py-5"
        >
          <InstitutionForm
            draft={draft}
            onChange={setDraft}
            preset={preset}
            onPresetChange={setPreset}
            ocidPrefix="onboarding"
            compact
            errors={errors}
          />

          {formError && (
            <p
              role="alert"
              data-ocid="onboarding.error_state"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {formError}
            </p>
          )}

          <DialogFooter className="sm:justify-center">
            <Button
              type="submit"
              data-ocid="onboarding.submit_button"
              disabled={createProfile.isPending}
              className="w-full sm:w-auto"
            >
              {createProfile.isPending ? "Setting up…" : "Enter my logbook"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
