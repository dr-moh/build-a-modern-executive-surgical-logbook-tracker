import {
  type CaseInput,
  type CaseRecord,
  type RotationHospital,
  Sex,
  createActor,
} from "@/backend";
import { useInstitution } from "@/components/InstitutionProvider";
import { TrayIcon } from "@/components/icons/SurgicalIcons";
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
import { Textarea } from "@/components/ui/textarea";
import { useListProcedureGroups } from "@/hooks/useQueries";
import { toMonthKey } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ClipboardPaste,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { PROCEDURE_GROUPS, resolveRoleCoding } from "./constants";
import { type ParsedRow, parseImportText } from "./import-parser";

interface BulkImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rotations: RotationHospital[];
  defaultRotationId: bigint;
  /** All existing cases, used to continue each rotation's sequence. */
  cases: CaseRecord[];
}

const PLACEHOLDER = `No.	Date	MRN	AGE	SEX	DIAGNOSIS	PROCEDURE	IV't	OUTCOME
1	12/03/2025	1029384	34y	M	Acute appendicitis	Laparoscopic appendicectomy	2 E	Stable
2	14/03/2025	2048576	52y	F	Gallstone disease	Laparoscopic cholecystectomy	1	Stable`;

export function BulkImportDialog({
  open,
  onOpenChange,
  rotations,
  defaultRotationId,
  cases,
}: BulkImportDialogProps) {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  const { active } = useInstitution();
  const roleCoding = useMemo(
    () => resolveRoleCoding(active?.roleLegend),
    [active?.roleLegend],
  );
  const addBatch = useMutation({
    mutationFn: async ({
      rotationId: targetRotationId,
      inputs,
    }: {
      rotationId: bigint;
      inputs: CaseInput[];
    }) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.addCasesBatch(targetRotationId, inputs);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["cases"] });
    },
  });
  const { data: customGroups } = useListProcedureGroups();

  const [rotationId, setRotationId] = useState<string>(
    defaultRotationId.toString(),
  );
  const [raw, setRaw] = useState("");
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const groupOptions = useMemo(() => {
    const custom = (customGroups ?? []).map((group) => group.name);
    return [...PROCEDURE_GROUPS, ...custom];
  }, [customGroups]);

  const selectedRotation = rotations.find(
    (rotation) => rotation.id.toString() === rotationId,
  );

  const flaggedCount = rows.filter((row) => row.issues.length > 0).length;

  const handleParse = () => {
    if (!raw.trim()) {
      setError("Paste at least one case row to import.");
      return;
    }
    setError(null);
    setRows(parseImportText(raw, groupOptions));
  };

  const patchRow = (key: string, next: Partial<ParsedRow>) => {
    setRows((current) =>
      current.map((row) => {
        if (row.key !== key) return row;
        const merged = { ...row, ...next };
        // Recompute issues from the edited values.
        const issues: string[] = [];
        if (!merged.date) issues.push("Unreadable date");
        if (!merged.diagnosis.trim()) issues.push("Missing diagnosis");
        if (!merged.procedure.trim()) issues.push("Missing procedure");
        return { ...merged, issues };
      }),
    );
  };

  const deleteRow = (key: string) => {
    setRows((current) => current.filter((row) => row.key !== key));
  };

  const handleImport = () => {
    if (!selectedRotation) {
      setError("Choose the hospital / rotation to import into.");
      return;
    }
    if (rows.length === 0) {
      setError("There are no rows to import.");
      return;
    }
    if (flaggedCount > 0) {
      setError(
        `Fix or delete the ${flaggedCount} flagged ${
          flaggedCount === 1 ? "row" : "rows"
        } before importing.`,
      );
      return;
    }
    setError(null);

    // Continue the selected rotation's sequence from its highest existing case.
    const startSeqNo =
      cases
        .filter((record) => record.rotationId === selectedRotation.id)
        .reduce(
          (max, record) => (record.seqNo > max ? record.seqNo : max),
          0n,
        ) + 1n;

    const inputs: CaseInput[] = rows.map((row, index) => ({
      seqNo: startSeqNo + BigInt(index),
      date: row.date,
      mrn: row.mrn.trim(),
      age: row.age.trim(),
      sex: row.sex,
      diagnosis: row.diagnosis.trim(),
      procedure: row.procedure.trim(),
      procedureGroup: row.procedureGroup,
      involvement: row.involvement,
      emergency: row.emergency,
      outcome: row.outcome.trim() || "Stable",
      signature: "",
      pearls: "",
      rotationId: selectedRotation.id,
      monthKey: toMonthKey(row.date),
      customValues: [],
    }));

    addBatch.mutate(
      { rotationId: selectedRotation.id, inputs },
      {
        onSuccess: (created) => {
          toast.success(
            `Imported ${created.length} ${
              created.length === 1 ? "case" : "cases"
            } into ${selectedRotation.name}.`,
          );
          setRaw("");
          setRows([]);
          onOpenChange(false);
        },
        onError: (err) =>
          setError(
            err instanceof Error ? err.message : "Could not import the cases.",
          ),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-ocid="logbook.bulk_import_modal"
        className="max-h-[92vh] overflow-y-auto border-border bg-card shadow-panel sm:max-w-5xl"
      >
        <DialogHeader>
          <p className="micro-label text-primary">Batch entry</p>
          <DialogTitle className="font-display tracking-tight">
            Bulk import cases
          </DialogTitle>
          <DialogDescription>
            Paste rows copied from Word, Excel, CSV or a PDF table, review the
            preview, then import them all into one rotation.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label className="micro-label">Hospital / Rotation</Label>
              <Select value={rotationId} onValueChange={setRotationId}>
                <SelectTrigger
                  data-ocid="logbook.bulk_import.rotation_select"
                  className="w-full"
                >
                  <SelectValue placeholder="Choose a rotation" />
                </SelectTrigger>
                <SelectContent>
                  {rotations.map((rotation) => (
                    <SelectItem
                      key={rotation.id.toString()}
                      value={rotation.id.toString()}
                    >
                      {rotation.name} · {rotation.speciality}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label className="micro-label">Import summary</Label>
              <div className="rounded-md border border-border bg-muted/40 px-3 py-2 text-sm">
                <p className="text-foreground">
                  {selectedRotation
                    ? selectedRotation.name
                    : "No rotation selected"}
                </p>
                <p className="nums-tabular font-mono text-xs text-muted-foreground">
                  {rows.length} {rows.length === 1 ? "row" : "rows"} ready
                  {flaggedCount > 0 ? ` · ${flaggedCount} flagged` : ""}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="bulk-import-text" className="micro-label">
              Paste rows
            </Label>
            <Textarea
              id="bulk-import-text"
              value={raw}
              onChange={(event) => setRaw(event.target.value)}
              placeholder={PLACEHOLDER}
              rows={6}
              data-ocid="logbook.bulk_import.textarea"
              className="font-mono text-xs"
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleParse}
                data-ocid="logbook.bulk_import.parse_button"
              >
                <ClipboardPaste className="size-4" aria-hidden="true" />
                Parse rows
              </Button>
              <p className="text-xs text-muted-foreground">
                Columns: No. | Date | MRN | AGE | SEX | DIAGNOSIS | PROCEDURE |
                IV't | OUTCOME
              </p>
            </div>
          </div>

          {rows.length > 0 ? (
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <p className="micro-label">Import preview</p>
                <p className="nums-tabular font-mono text-xs text-muted-foreground">
                  {rows.length} {rows.length === 1 ? "row" : "rows"}
                </p>
              </div>
              <div className="overflow-x-auto rounded-md border border-border">
                <table
                  data-ocid="logbook.bulk_import.preview_table"
                  className="w-full min-w-[64rem] border-collapse text-sm"
                >
                  <thead className="bg-muted/60">
                    <tr className="text-left">
                      <th className="micro-label px-2 py-2 font-medium">
                        Date
                      </th>
                      <th className="micro-label px-2 py-2 font-medium">MRN</th>
                      <th className="micro-label px-2 py-2 font-medium">Age</th>
                      <th className="micro-label px-2 py-2 font-medium">Sex</th>
                      <th className="micro-label px-2 py-2 font-medium">
                        Diagnosis
                      </th>
                      <th className="micro-label px-2 py-2 font-medium">
                        Procedure
                      </th>
                      <th className="micro-label px-2 py-2 font-medium">
                        Group
                      </th>
                      <th className="micro-label px-2 py-2 font-medium">
                        IV't
                      </th>
                      <th className="micro-label px-2 py-2 font-medium">
                        Outcome
                      </th>
                      <th className="px-2 py-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, index) => (
                      <tr
                        key={row.key}
                        data-ocid={`logbook.bulk_import.row.${index + 1}`}
                        className={cn(
                          "border-t border-border align-top",
                          row.issues.length > 0 && "bg-destructive/5",
                        )}
                      >
                        <td className="px-2 py-1.5">
                          <Input
                            type="date"
                            value={row.date}
                            onChange={(event) =>
                              patchRow(row.key, { date: event.target.value })
                            }
                            className="nums-tabular h-8 w-36 font-mono"
                            data-ocid={`logbook.bulk_import.date_input.${index + 1}`}
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <Input
                            value={row.mrn}
                            onChange={(event) =>
                              patchRow(row.key, { mrn: event.target.value })
                            }
                            className="nums-tabular h-8 w-28 font-mono"
                            data-ocid={`logbook.bulk_import.mrn_input.${index + 1}`}
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <Input
                            value={row.age}
                            onChange={(event) =>
                              patchRow(row.key, { age: event.target.value })
                            }
                            className="nums-tabular h-8 w-20 font-mono"
                            data-ocid={`logbook.bulk_import.age_input.${index + 1}`}
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <Select
                            value={row.sex}
                            onValueChange={(value) =>
                              patchRow(row.key, { sex: value as Sex })
                            }
                          >
                            <SelectTrigger
                              className="h-8 w-20"
                              data-ocid={`logbook.bulk_import.sex_select.${index + 1}`}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={Sex.M}>M</SelectItem>
                              <SelectItem value={Sex.F}>F</SelectItem>
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="px-2 py-1.5">
                          <Input
                            value={row.diagnosis}
                            onChange={(event) =>
                              patchRow(row.key, {
                                diagnosis: event.target.value,
                              })
                            }
                            className="h-8 w-48"
                            data-ocid={`logbook.bulk_import.diagnosis_input.${index + 1}`}
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <Input
                            value={row.procedure}
                            onChange={(event) =>
                              patchRow(row.key, {
                                procedure: event.target.value,
                              })
                            }
                            className="h-8 w-48"
                            data-ocid={`logbook.bulk_import.procedure_input.${index + 1}`}
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <Select
                            value={row.procedureGroup}
                            onValueChange={(value) =>
                              patchRow(row.key, { procedureGroup: value })
                            }
                          >
                            <SelectTrigger
                              className="h-8 w-44"
                              data-ocid={`logbook.bulk_import.group_select.${index + 1}`}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {groupOptions.map((group) => (
                                <SelectItem key={group} value={group}>
                                  {group}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="px-2 py-1.5">
                          <div className="flex items-center gap-1">
                            <Select
                              value={row.involvement.toString()}
                              onValueChange={(value) =>
                                patchRow(row.key, {
                                  involvement: BigInt(value),
                                })
                              }
                            >
                              <SelectTrigger
                                className="h-8 w-14 font-mono"
                                data-ocid={`logbook.bulk_import.involvement_select.${index + 1}`}
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {roleCoding.map((role) => (
                                  <SelectItem
                                    key={role.value.toString()}
                                    value={role.value.toString()}
                                  >
                                    {role.code}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <button
                              type="button"
                              onClick={() =>
                                patchRow(row.key, {
                                  emergency: !row.emergency,
                                })
                              }
                              aria-pressed={row.emergency}
                              aria-label="Toggle emergency flag"
                              data-ocid={`logbook.bulk_import.emergency_toggle.${index + 1}`}
                              className={cn(
                                "h-8 rounded-md border px-2 font-mono text-xs font-semibold transition-smooth",
                                row.emergency
                                  ? "border-destructive bg-destructive/15 text-destructive"
                                  : "border-input text-muted-foreground hover:bg-muted",
                              )}
                            >
                              E
                            </button>
                          </div>
                        </td>
                        <td className="px-2 py-1.5">
                          <Input
                            value={row.outcome}
                            onChange={(event) =>
                              patchRow(row.key, { outcome: event.target.value })
                            }
                            className="h-8 w-36"
                            data-ocid={`logbook.bulk_import.outcome_input.${index + 1}`}
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <div className="flex items-center gap-1">
                            {row.issues.length > 0 ? (
                              <span
                                title={row.issues.join(", ")}
                                data-ocid={`logbook.bulk_import.warning.${index + 1}`}
                                className="flex items-center gap-1 rounded-full border border-destructive/40 bg-destructive/10 px-2 py-0.5 text-[0.65rem] font-medium text-destructive"
                              >
                                <AlertTriangle
                                  className="size-3"
                                  aria-hidden="true"
                                />
                                {row.issues[0]}
                              </span>
                            ) : null}
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-8 text-destructive hover:text-destructive"
                              onClick={() => deleteRow(row.key)}
                              aria-label={`Delete preview row ${index + 1}`}
                              data-ocid={`logbook.bulk_import.delete_button.${index + 1}`}
                            >
                              <Trash2 className="size-4" aria-hidden="true" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div
              data-ocid="logbook.bulk_import.empty_state"
              className="flex flex-col items-center gap-2 rounded-md border border-dashed border-border bg-muted/20 px-6 py-8 text-center"
            >
              <span className="flex size-12 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
                <TrayIcon className="size-6" />
              </span>
              <p className="text-sm font-medium text-foreground">
                No rows parsed yet
              </p>
              <p className="max-w-sm text-xs text-muted-foreground">
                Paste your table above and press Parse rows to build an editable
                preview before importing.
              </p>
            </div>
          )}

          {error ? (
            <p
              data-ocid="logbook.bulk_import.error_state"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {error}
            </p>
          ) : null}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-ocid="logbook.bulk_import.cancel_button"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleImport}
            disabled={addBatch.isPending || rows.length === 0}
            data-ocid="logbook.bulk_import.import_button"
          >
            {addBatch.isPending ? (
              <Loader2
                className="size-4 motion-safe:animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Upload className="size-4" aria-hidden="true" />
            )}
            Import all {rows.length} {rows.length === 1 ? "case" : "cases"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
