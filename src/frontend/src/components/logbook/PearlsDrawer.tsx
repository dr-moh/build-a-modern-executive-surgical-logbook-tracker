import type { CaseRecord } from "@/backend";
import { useInstitution } from "@/components/InstitutionProvider";
import { StitchIcon } from "@/components/icons/SurgicalIcons";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateCase } from "@/hooks/useQueries";
import { formatDate, formatSeqNo } from "@/lib/format";
import { Loader2, Save } from "lucide-react";
import { useEffect, useState } from "react";

export function PearlsDrawer({
  record,
  onOpenChange,
}: {
  record: CaseRecord | null;
  onOpenChange: (open: boolean) => void;
}) {
  const updateCase = useUpdateCase();
  const { active } = useInstitution();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (record) {
      setText(record.pearls);
      setError(null);
    }
  }, [record]);

  const handleSave = () => {
    if (!record) return;
    setError(null);
    updateCase.mutate(
      {
        id: record.id,
        input: {
          seqNo: record.seqNo,
          date: record.date,
          mrn: record.mrn,
          age: record.age,
          sex: record.sex,
          diagnosis: record.diagnosis,
          procedure: record.procedure,
          procedureGroup: record.procedureGroup,
          involvement: record.involvement,
          emergency: record.emergency,
          outcome: record.outcome,
          signature: record.signature,
          pearls: text.trim(),
          rotationId: record.rotationId,
          monthKey: record.monthKey,
          customValues: record.customValues,
        },
      },
      {
        onSuccess: () => onOpenChange(false),
        onError: (err) =>
          setError(
            err instanceof Error ? err.message : "Could not save the pearls.",
          ),
      },
    );
  };

  return (
    <Sheet open={!!record} onOpenChange={onOpenChange}>
      <SheetContent
        data-ocid="logbook.pearls_drawer"
        className="flex w-full flex-col gap-4 border-border bg-card shadow-panel sm:max-w-md"
      >
        <SheetHeader>
          <p className="micro-label text-primary">Operative pearls</p>
          <SheetTitle className="flex items-center gap-2 font-display tracking-tight">
            <span className="flex size-8 items-center justify-center rounded-md border border-primary/30 bg-primary/10 text-primary">
              <StitchIcon className="size-4" />
            </span>
            Key steps &amp; pearls
          </SheetTitle>
          <SheetDescription className="nums-tabular font-mono text-xs">
            {record
              ? `Case ${formatSeqNo(record.seqNo)} · ${formatDate(record.date, active?.dateFormat)} · ${record.procedure}`
              : ""}
          </SheetDescription>
        </SheetHeader>

        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Key steps, pitfalls and pearls worth remembering for this operation."
          data-ocid="logbook.pearls_input"
          className="min-h-64 flex-1"
        />

        {error ? (
          <p
            data-ocid="logbook.pearls.error_state"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-ocid="logbook.pearls.cancel_button"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={updateCase.isPending}
            data-ocid="logbook.pearls.save_button"
          >
            {updateCase.isPending ? (
              <Loader2
                className="size-4 motion-safe:animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Save className="size-4" aria-hidden="true" />
            )}
            Save pearls
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
