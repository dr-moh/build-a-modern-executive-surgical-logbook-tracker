import {
  type CaseInput,
  type CaseRecord,
  type CustomColumn,
  type ProcedureGroup,
  Sex,
} from "@/backend";
import { useInstitution } from "@/components/InstitutionProvider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  useAddCase,
  useAddProcedureGroup,
  useDeleteProcedureGroup,
  useListProcedureGroups,
  useUpdateCase,
} from "@/hooks/useQueries";
import { toMonthKey, todayIso } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Check, Loader2, Plus, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  CLAVIEN_DINDO,
  OUTCOME_PRESETS,
  PROCEDURE_GROUPS,
  composeOutcome,
  resolveRoleCoding,
  splitOutcome,
} from "./constants";

interface CaseFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: CaseRecord | null;
  rotationId: bigint;
  monthKey: string;
  nextSeqNo: bigint;
  customColumns: CustomColumn[];
}

interface Draft {
  date: string;
  mrn: string;
  age: string;
  sex: Sex;
  diagnosis: string;
  procedure: string;
  procedureGroup: string;
  involvement: bigint;
  emergency: boolean;
  outcomePreset: string;
  outcomeDetail: string;
  signature: string;
  pearls: string;
  customValues: Record<string, string>;
}

function emptyDraft(monthKey: string): Draft {
  const date = monthKey ? `${monthKey}-01` : todayIso();
  return {
    date,
    mrn: "",
    age: "",
    sex: Sex.M,
    diagnosis: "",
    procedure: "",
    procedureGroup: PROCEDURE_GROUPS[0],
    involvement: 2n,
    emergency: false,
    outcomePreset: "Stable",
    outcomeDetail: "",
    signature: "",
    pearls: "",
    customValues: {},
  };
}

function draftFromRecord(record: CaseRecord): Draft {
  const { preset, detail } = splitOutcome(record.outcome);
  const customValues: Record<string, string> = {};
  for (const [id, value] of record.customValues) {
    customValues[id.toString()] = value;
  }
  return {
    date: record.date,
    mrn: record.mrn,
    age: record.age,
    sex: record.sex,
    diagnosis: record.diagnosis,
    procedure: record.procedure,
    procedureGroup: record.procedureGroup,
    involvement: record.involvement,
    emergency: record.emergency,
    outcomePreset: preset,
    outcomeDetail: detail,
    signature: record.signature,
    pearls: record.pearls,
    customValues,
  };
}

export function CaseFormDialog({
  open,
  onOpenChange,
  editing,
  rotationId,
  monthKey,
  nextSeqNo,
  customColumns,
}: CaseFormDialogProps) {
  const addCase = useAddCase();
  const updateCase = useUpdateCase();
  const { active } = useInstitution();
  const institutionId = active?.id ?? 0n;
  const roleCoding = useMemo(
    () => resolveRoleCoding(active?.roleLegend),
    [active?.roleLegend],
  );
  const { data: customGroups = [] } = useListProcedureGroups();
  const addProcedureGroup = useAddProcedureGroup();
  const deleteProcedureGroup = useDeleteProcedureGroup();
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(monthKey));
  const [error, setError] = useState<string | null>(null);
  const [newGroupName, setNewGroupName] = useState("");
  const [groupError, setGroupError] = useState<string | null>(null);

  // Re-seed the draft only when the dialog opens for a new target.
  useEffect(() => {
    if (!open) return;
    setDraft(editing ? draftFromRecord(editing) : emptyDraft(monthKey));
    setError(null);
    setNewGroupName("");
    setGroupError(null);
  }, [open, editing, monthKey]);

  const isPending = addCase.isPending || updateCase.isPending;

  const patch = (next: Partial<Draft>) =>
    setDraft((current) => ({ ...current, ...next }));

  const standardGroups = useMemo(
    () =>
      PROCEDURE_GROUPS.map((name) => ({
        name,
        custom: null as ProcedureGroup | null,
      })),
    [],
  );
  const customGroupOptions = useMemo(
    () =>
      [...customGroups]
        .sort((a, b) => Number(a.order - b.order))
        .map((group) => ({ name: group.name, custom: group })),
    [customGroups],
  );

  const findExistingGroup = (name: string) => {
    const target = name.trim().toLowerCase();
    if (!target) return null;
    const standard = PROCEDURE_GROUPS.find(
      (group) => group.toLowerCase() === target,
    );
    if (standard) return standard;
    const custom = customGroups.find(
      (group) => group.name.trim().toLowerCase() === target,
    );
    return custom ? custom.name : null;
  };

  const handleAddGroup = () => {
    const name = newGroupName.trim();
    if (!name) {
      setGroupError("Type a procedure name to add it.");
      return;
    }
    const existing = findExistingGroup(name);
    if (existing) {
      patch({ procedureGroup: existing });
      setNewGroupName("");
      setGroupError(null);
      return;
    }
    setGroupError(null);
    addProcedureGroup.mutate(
      { name, order: BigInt(customGroups.length), institutionId },
      {
        onSuccess: (created) => {
          patch({ procedureGroup: created.name });
          setNewGroupName("");
        },
        onError: (err) =>
          setGroupError(
            err instanceof Error ? err.message : "Could not add the group.",
          ),
      },
    );
  };

  const handleDeleteGroup = (group: ProcedureGroup) => {
    deleteProcedureGroup.mutate(group.id, {
      onSuccess: () => {
        if (draft.procedureGroup === group.name) {
          patch({ procedureGroup: PROCEDURE_GROUPS[0] });
        }
      },
      onError: (err) =>
        setGroupError(
          err instanceof Error ? err.message : "Could not delete the group.",
        ),
    });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft.date) {
      setError("A case date is required.");
      return;
    }
    if (!draft.diagnosis.trim() || !draft.procedure.trim()) {
      setError("Diagnosis and procedure are both required.");
      return;
    }
    setError(null);

    const customValues: Array<[bigint, string]> = customColumns.map(
      (column) => [column.id, draft.customValues[column.id.toString()] ?? ""],
    );

    const input: CaseInput = {
      seqNo: editing ? editing.seqNo : nextSeqNo,
      date: draft.date,
      mrn: draft.mrn.trim(),
      age: draft.age.trim(),
      sex: draft.sex,
      diagnosis: draft.diagnosis.trim(),
      procedure: draft.procedure.trim(),
      procedureGroup: draft.procedureGroup,
      involvement: draft.involvement,
      emergency: draft.emergency,
      outcome: composeOutcome(draft.outcomePreset, draft.outcomeDetail),
      signature: draft.signature.trim(),
      pearls: draft.pearls.trim(),
      rotationId,
      monthKey: toMonthKey(draft.date) || monthKey,
      customValues,
    };

    const onError = (err: unknown) =>
      setError(err instanceof Error ? err.message : "Could not save the case.");

    if (editing) {
      updateCase.mutate(
        { id: editing.id, input },
        { onSuccess: () => onOpenChange(false), onError },
      );
    } else {
      addCase.mutate(input, {
        onSuccess: () => onOpenChange(false),
        onError,
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-ocid="logbook.case_modal"
        className="max-h-[90vh] overflow-y-auto border-border bg-card shadow-panel sm:max-w-2xl"
      >
        <DialogHeader>
          <p className="micro-label text-primary">Operative record</p>
          <DialogTitle className="font-display tracking-tight">
            {editing ? "Edit case" : "Log a new case"}
          </DialogTitle>
          <DialogDescription>
            {editing
              ? "Update the operative record. Sequence number stays fixed."
              : "Record the operative details for the selected rotation and month."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Date" htmlFor="case-date">
              <Input
                id="case-date"
                type="date"
                value={draft.date}
                onChange={(e) => patch({ date: e.target.value })}
                data-ocid="logbook.form.date_input"
                className="nums-tabular font-mono"
              />
            </Field>
            <Field label="MRN" htmlFor="case-mrn">
              <Input
                id="case-mrn"
                value={draft.mrn}
                onChange={(e) => patch({ mrn: e.target.value })}
                placeholder="e.g. 1029384"
                data-ocid="logbook.form.mrn_input"
                className="nums-tabular font-mono"
              />
            </Field>
            <Field label="Age" htmlFor="case-age">
              <Input
                id="case-age"
                value={draft.age}
                onChange={(e) => patch({ age: e.target.value })}
                placeholder="e.g. 34y 6m 12d"
                data-ocid="logbook.form.age_input"
                className="nums-tabular font-mono"
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Sex">
              <div className="flex gap-2">
                {[Sex.M, Sex.F].map((sex) => (
                  <button
                    key={sex}
                    type="button"
                    onClick={() => patch({ sex })}
                    data-ocid={`logbook.form.sex_${sex.toLowerCase()}`}
                    className={cn(
                      "h-9 flex-1 rounded-md border text-sm font-medium transition-smooth",
                      draft.sex === sex
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-input text-muted-foreground hover:bg-muted",
                    )}
                  >
                    {sex === Sex.M ? "Male" : "Female"}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Procedure group">
              <Select
                value={draft.procedureGroup}
                onValueChange={(value) => patch({ procedureGroup: value })}
              >
                <SelectTrigger
                  data-ocid="logbook.form.procedure_group_select"
                  className="w-full"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {standardGroups.map((group) => (
                    <SelectItem key={group.name} value={group.name}>
                      {group.name}
                    </SelectItem>
                  ))}
                  {customGroupOptions.length > 0 ? (
                    <>
                      <div className="micro-label px-2 py-1.5">
                        Your custom groups
                      </div>
                      {customGroupOptions.map((group) => (
                        <SelectItem key={group.name} value={group.name}>
                          {group.name}
                        </SelectItem>
                      ))}
                    </>
                  ) : null}
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className="grid gap-2 rounded-md border border-dashed border-border bg-muted/20 p-3">
            <Label htmlFor="case-new-group" className="micro-label">
              Add a custom procedure group
            </Label>
            <div className="flex gap-2">
              <Input
                id="case-new-group"
                value={newGroupName}
                onChange={(e) => {
                  setNewGroupName(e.target.value);
                  if (groupError) setGroupError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddGroup();
                  }
                }}
                placeholder="e.g. Laparoscopic Splenectomy"
                data-ocid="logbook.form.new_group_input"
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddGroup}
                disabled={addProcedureGroup.isPending || !newGroupName.trim()}
                data-ocid="logbook.form.add_group_button"
              >
                {addProcedureGroup.isPending ? (
                  <Loader2
                    className="size-4 motion-safe:animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Plus className="size-4" aria-hidden="true" />
                )}
                Add
              </Button>
            </div>
            {groupError ? (
              <p
                data-ocid="logbook.form.group_error_state"
                className="text-xs text-destructive"
              >
                {groupError}
              </p>
            ) : null}
            {customGroupOptions.length > 0 ? (
              <ul
                data-ocid="logbook.form.custom_group_list"
                className="mt-1 flex flex-wrap gap-1.5"
              >
                {customGroupOptions.map((group) => {
                  const isActive = draft.procedureGroup === group.name;
                  return (
                    <li key={group.name}>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border py-0.5 pl-2.5 pr-1 text-xs transition-smooth",
                          isActive
                            ? "border-primary bg-primary/15 text-primary"
                            : "border-input text-muted-foreground",
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => patch({ procedureGroup: group.name })}
                          data-ocid="logbook.form.custom_group_select"
                          className="inline-flex items-center gap-1"
                        >
                          {isActive ? (
                            <Check className="size-3" aria-hidden="true" />
                          ) : null}
                          {group.name}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteGroup(group.custom)}
                          disabled={deleteProcedureGroup.isPending}
                          aria-label={`Delete custom group ${group.name}`}
                          data-ocid="logbook.form.delete_group_button"
                          className="rounded-full p-0.5 text-muted-foreground transition-smooth hover:bg-destructive/15 hover:text-destructive disabled:opacity-50"
                        >
                          <Trash2 className="size-3" aria-hidden="true" />
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>

          <Field label="Diagnosis" htmlFor="case-diagnosis">
            <Input
              id="case-diagnosis"
              value={draft.diagnosis}
              onChange={(e) => patch({ diagnosis: e.target.value })}
              placeholder="e.g. Acute appendicitis"
              data-ocid="logbook.form.diagnosis_input"
            />
          </Field>

          <Field label="Procedure" htmlFor="case-procedure">
            <Input
              id="case-procedure"
              value={draft.procedure}
              onChange={(e) => patch({ procedure: e.target.value })}
              placeholder="e.g. Laparoscopic appendicectomy"
              data-ocid="logbook.form.procedure_input"
            />
          </Field>

          <Field label="Involvement role">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {roleCoding.map((role) => (
                <button
                  key={role.value.toString()}
                  type="button"
                  onClick={() => patch({ involvement: role.value })}
                  data-ocid={`logbook.form.involvement_${role.value.toString()}`}
                  className={cn(
                    "rounded-md border px-2 py-2 text-left transition-smooth",
                    draft.involvement === role.value
                      ? "border-primary bg-primary/15"
                      : "border-input hover:bg-muted",
                  )}
                >
                  <span className="nums-tabular block font-mono text-sm font-semibold text-foreground">
                    {role.code}
                  </span>
                  <span className="block text-[0.7rem] leading-tight text-muted-foreground">
                    {role.label}
                  </span>
                </button>
              ))}
            </div>
          </Field>

          <div className="flex items-center justify-between rounded-md border border-input px-3 py-2">
            <div>
              <p className="text-sm font-medium text-foreground">
                Emergency case
              </p>
              <p className="text-xs text-muted-foreground">
                Marks the case crimson and adds an (E) to the involvement badge.
              </p>
            </div>
            <Switch
              checked={draft.emergency}
              onCheckedChange={(checked) => patch({ emergency: checked })}
              data-ocid="logbook.form.emergency_switch"
              aria-label="Emergency case"
            />
          </div>

          <Field label="Outcome">
            <div className="flex flex-wrap gap-2">
              {OUTCOME_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => patch({ outcomePreset: preset })}
                  data-ocid={`logbook.form.outcome_${preset
                    .toLowerCase()
                    .replace(/\s+/g, "_")}`}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-smooth",
                    draft.outcomePreset === preset
                      ? preset === "Stable"
                        ? "border-success bg-success/15 text-success"
                        : "border-destructive bg-destructive/15 text-destructive"
                      : "border-input text-muted-foreground hover:bg-muted",
                  )}
                >
                  {preset}
                </button>
              ))}
              <button
                type="button"
                onClick={() => patch({ outcomePreset: "Custom" })}
                data-ocid="logbook.form.outcome_custom"
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-smooth",
                  draft.outcomePreset === "Custom"
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-input text-muted-foreground hover:bg-muted",
                )}
              >
                Custom
              </button>
            </div>

            {draft.outcomePreset === "Complication" ? (
              <div className="mt-2">
                <Select
                  value={draft.outcomeDetail || undefined}
                  onValueChange={(value) => patch({ outcomeDetail: value })}
                >
                  <SelectTrigger
                    data-ocid="logbook.form.clavien_select"
                    className="w-full"
                  >
                    <SelectValue placeholder="Select Clavien–Dindo grade" />
                  </SelectTrigger>
                  <SelectContent>
                    {CLAVIEN_DINDO.map((grade) => (
                      <SelectItem key={grade} value={grade}>
                        {grade}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}

            {draft.outcomePreset === "Delayed Discharge" ||
            draft.outcomePreset === "Custom" ? (
              <Input
                value={draft.outcomeDetail}
                onChange={(e) => patch({ outcomeDetail: e.target.value })}
                placeholder={
                  draft.outcomePreset === "Custom"
                    ? "Describe the outcome"
                    : "e.g. 3 extra days for wound care"
                }
                data-ocid="logbook.form.outcome_detail_input"
                className="mt-2"
              />
            ) : null}
          </Field>

          <Field label="Consultant signature note" htmlFor="case-signature">
            <Input
              id="case-signature"
              value={draft.signature}
              onChange={(e) => patch({ signature: e.target.value })}
              placeholder="e.g. Dr. A. Bekele — countersigned"
              data-ocid="logbook.form.signature_input"
            />
          </Field>

          <Field label="Operative pearls & key steps" htmlFor="case-pearls">
            <Textarea
              id="case-pearls"
              value={draft.pearls}
              onChange={(e) => patch({ pearls: e.target.value })}
              placeholder="Key steps, pitfalls and pearls worth remembering."
              data-ocid="logbook.form.pearls_input"
              rows={3}
            />
          </Field>

          {customColumns.length > 0 ? (
            <div className="grid gap-4 rounded-md border border-dashed border-border bg-muted/20 p-3 sm:grid-cols-2">
              {customColumns.map((column) => (
                <Field
                  key={column.id.toString()}
                  label={column.header}
                  htmlFor={`custom-${column.id.toString()}`}
                >
                  <Input
                    id={`custom-${column.id.toString()}`}
                    value={draft.customValues[column.id.toString()] ?? ""}
                    onChange={(e) =>
                      patch({
                        customValues: {
                          ...draft.customValues,
                          [column.id.toString()]: e.target.value,
                        },
                      })
                    }
                    data-ocid="logbook.form.custom_input"
                  />
                </Field>
              ))}
            </div>
          ) : null}

          {error ? (
            <p
              data-ocid="logbook.form.error_state"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {error}
            </p>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-ocid="logbook.form.cancel_button"
            >
              <X className="size-4" aria-hidden="true" />
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              data-ocid="logbook.form.submit_button"
            >
              {isPending ? (
                <Loader2
                  className="size-4 motion-safe:animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Plus className="size-4" aria-hidden="true" />
              )}
              {editing ? "Save changes" : "Add case"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={htmlFor} className="micro-label">
        {label}
      </Label>
      {children}
    </div>
  );
}
