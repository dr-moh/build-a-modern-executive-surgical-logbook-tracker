import type { ResidentProfile } from "@/backend";
import { useInstitution } from "@/components/InstitutionProvider";
import { PrintDocument } from "@/components/print/PrintDocument";
import {
  academicYearLabel,
  groupCasesByHospital,
  monthKeysOf,
  selectionLabel,
} from "@/components/print/print-helpers";
import type { PrintScope, PrintSelection } from "@/components/print/types";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  useListAcademicActivities,
  useListCases,
  useListTrainingAttachments,
} from "@/hooks/useQueries";
import { formatMonthKeyLong } from "@/lib/format";
import { cn } from "@/lib/utils";
import { FileText, Printer } from "lucide-react";
import { useMemo, useState } from "react";
import "@/print.css";
import "@/components/print/print-document.css";

const SCOPES: { value: PrintScope; label: string; hint: string }[] = [
  {
    value: "hospital",
    label: "Single hospital",
    hint: "One rotation's consolidation sheet and monthly case pages.",
  },
  {
    value: "month",
    label: "Specific month",
    hint: "Every hospital's case log for one calendar month.",
  },
  {
    value: "annual",
    label: "Full annual logbook",
    hint: "Cover, notes, attachments, consolidation sheets and all case pages.",
  },
];

export default function PrintPage() {
  const { active, isLoading: institutionLoading } = useInstitution();
  const { data: cases = [], isLoading: casesLoading } = useListCases();
  const { data: attachments = [] } = useListTrainingAttachments();
  const { data: activities = [] } = useListAcademicActivities();

  const profile = useMemo<ResidentProfile | null>(() => {
    if (!active) return null;
    return {
      universityName: active.universityName,
      pgyLevel: active.pgyLevel,
      owner: { toString: () => "" } as unknown as ResidentProfile["owner"],
      rotations: active.rotations,
      academicYear: active.academicYear,
      primaryHospital: active.primaryHospital,
      updatedAt: active.updatedAt,
      residentIdNo: active.residentIdNo,
      residentName: active.residentName,
      bilingualHeader: active.secondaryHeader.trim().length > 0,
      secondaryHeader: active.secondaryHeader,
      dateFormat: active.dateFormat,
      pageSize: active.pageSize,
      roleLegend: active.roleLegend,
      specialty: active.specialty,
    } as ResidentProfile;
  }, [active]);

  const rotations = active?.rotations ?? [];
  const allMonthKeys = useMemo(() => monthKeysOf(cases), [cases]);

  const [scope, setScope] = useState<PrintScope>("annual");
  const [rotationId, setRotationId] = useState<string>("");
  const [monthKey, setMonthKey] = useState<string>("");
  const [includePearls, setIncludePearls] = useState(false);

  const effectiveRotationId =
    rotationId || (rotations[0] ? rotations[0].id.toString() : "");
  const effectiveMonthKey =
    monthKey || allMonthKeys[allMonthKeys.length - 1] || "";

  const selection: PrintSelection = useMemo(
    () => ({
      scope,
      rotationId:
        scope === "hospital" && effectiveRotationId
          ? BigInt(effectiveRotationId)
          : null,
      monthKey:
        scope === "month" && effectiveMonthKey ? effectiveMonthKey : null,
      includePearls,
    }),
    [scope, effectiveRotationId, effectiveMonthKey, includePearls],
  );

  const groups = useMemo(() => {
    const all = groupCasesByHospital(profile ?? null, cases);
    if (scope === "hospital" && selection.rotationId !== null) {
      return all.filter((group) => group.rotationId === selection.rotationId);
    }
    if (scope === "month" && selection.monthKey) {
      return all
        .map((group) => ({
          ...group,
          cases: group.cases.filter(
            (record) => record.monthKey === selection.monthKey,
          ),
        }))
        .filter((group) => group.cases.length > 0);
    }
    return all;
  }, [profile, cases, scope, selection.rotationId, selection.monthKey]);

  const isLoading = institutionLoading || casesLoading;
  const hasContent = groups.length > 0;
  const canPrint =
    !isLoading &&
    (scope === "annual"
      ? true
      : scope === "hospital"
        ? effectiveRotationId !== ""
        : effectiveMonthKey !== "");

  return (
    <div className="flex flex-col gap-6" data-ocid="print.page">
      {/* Chooser */}
      <section
        className="rounded-lg border border-border bg-card p-5 shadow-sm sm:p-6"
        data-ocid="print.chooser.section"
        data-print-hide
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Export
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground">
              Print &amp; Export Logbook
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Generate a crisp black-and-white A4 logbook for a single hospital,
              a specific month, or the full academic year.
            </p>
          </div>
          <Button
            type="button"
            onClick={() => window.print()}
            disabled={!canPrint}
            data-ocid="print.print_button"
            className="shrink-0"
          >
            <Printer className="size-4" />
            Print / Save as PDF
          </Button>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          {/* Scope cards */}
          <fieldset className="min-w-0">
            <legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              What to print
            </legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {SCOPES.map((option) => {
                const active = scope === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setScope(option.value)}
                    aria-pressed={active}
                    data-ocid={`print.scope.${option.value}`}
                    className={cn(
                      "flex flex-col gap-1 rounded-md border p-3 text-left transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "border-primary bg-primary/10"
                        : "border-border bg-background hover:border-primary/40",
                    )}
                  >
                    <span
                      className={cn(
                        "text-sm font-semibold",
                        active ? "text-primary" : "text-foreground",
                      )}
                    >
                      {option.label}
                    </span>
                    <span className="text-xs leading-snug text-muted-foreground">
                      {option.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Options */}
          <div className="flex flex-col gap-4">
            {scope === "hospital" ? (
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="print-hospital"
                  className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  Hospital / Rotation
                </label>
                <Select
                  value={effectiveRotationId}
                  onValueChange={setRotationId}
                >
                  <SelectTrigger
                    id="print-hospital"
                    data-ocid="print.hospital.select"
                  >
                    <SelectValue placeholder="Select a hospital" />
                  </SelectTrigger>
                  <SelectContent>
                    {rotations.map((rotation) => (
                      <SelectItem
                        key={rotation.id.toString()}
                        value={rotation.id.toString()}
                      >
                        {rotation.name}
                        {rotation.speciality ? ` · ${rotation.speciality}` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}

            {scope === "month" ? (
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="print-month"
                  className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  Month
                </label>
                <Select value={effectiveMonthKey} onValueChange={setMonthKey}>
                  <SelectTrigger
                    id="print-month"
                    data-ocid="print.month.select"
                  >
                    <SelectValue placeholder="Select a month" />
                  </SelectTrigger>
                  <SelectContent>
                    {allMonthKeys.length === 0 ? (
                      <SelectItem value="__none" disabled>
                        No recorded months
                      </SelectItem>
                    ) : (
                      allMonthKeys.map((key) => (
                        <SelectItem key={key} value={key}>
                          {formatMonthKeyLong(key)}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            ) : null}

            <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-background px-3 py-2.5">
              <div className="min-w-0">
                <label
                  htmlFor="print-pearls"
                  className="text-sm font-medium text-foreground"
                >
                  Include Operative Pearls &amp; Key Steps
                </label>
                <p className="text-xs text-muted-foreground">
                  Off by default. Adds the notes beneath each procedure.
                </p>
              </div>
              <Switch
                id="print-pearls"
                checked={includePearls}
                onCheckedChange={setIncludePearls}
                data-ocid="print.pearls.switch"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
          <FileText className="size-3.5 text-primary" />
          <span className="font-medium text-foreground">
            {selectionLabel(selection, profile ?? null)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="nums-tabular">
            {groups.reduce((sum, group) => sum + group.cases.length, 0)} cases
          </span>
          <span aria-hidden="true">·</span>
          <span className="nums-tabular">
            Academic year {academicYearLabel(profile ?? null)}
          </span>
        </div>
      </section>

      {/* Preview */}
      <section
        className="rounded-lg border border-border bg-muted/30 p-3 sm:p-6"
        data-ocid="print.preview.section"
      >
        <div
          className="mb-3 flex items-center justify-between gap-3"
          data-print-hide
        >
          <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Preview
          </h2>
          <span className="text-xs text-muted-foreground">
            A4 · black &amp; white
          </span>
        </div>

        {isLoading ? (
          <div
            className="flex min-h-[40vh] items-center justify-center rounded-md border border-dashed border-border bg-card text-sm text-muted-foreground"
            data-ocid="print.loading_state"
          >
            Preparing your logbook…
          </div>
        ) : !hasContent ? (
          <div
            className="flex min-h-[40vh] flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border bg-card p-8 text-center"
            data-ocid="print.empty_state"
          >
            <FileText className="size-8 text-muted-foreground" />
            <p className="font-display text-base font-semibold text-foreground">
              Nothing to print yet
            </p>
            <p className="max-w-sm text-sm text-muted-foreground">
              {scope === "month"
                ? "No cases are recorded for the selected month. Choose another month or log a case first."
                : "Log operative cases in the Case Logbook to generate a printable logbook."}
            </p>
          </div>
        ) : (
          <div className="flex justify-center overflow-hidden">
            <PrintDocument
              profile={profile ?? null}
              selection={selection}
              cases={cases}
              groups={groups}
              attachments={attachments}
              activities={activities}
            />
          </div>
        )}
      </section>
    </div>
  );
}
