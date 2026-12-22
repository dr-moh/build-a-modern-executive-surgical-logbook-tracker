import type { CaseRecord, CustomColumn } from "@/backend";
import { useInstitution } from "@/components/InstitutionProvider";
import { BulkImportDialog } from "@/components/logbook/BulkImportDialog";
import {
  EmergencyFlag,
  InvolvementBadge,
  OutcomePill,
} from "@/components/logbook/CaseBadges";
import { CaseFormDialog } from "@/components/logbook/CaseFormDialog";
import { CustomizeColumnsDialog } from "@/components/logbook/CustomizeColumnsDialog";
import { PearlsDrawer } from "@/components/logbook/PearlsDrawer";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useDeleteCase,
  useListCases,
  useListCustomColumns,
} from "@/hooks/useQueries";
import {
  formatCount,
  formatDate,
  formatMonthKey,
  formatSeqNo,
  toMonthKey,
} from "@/lib/format";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Columns3,
  Pencil,
  Plus,
  Printer,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { useMemo, useState } from "react";

const ALL = "__all__";

export default function LogbookPage() {
  const { active } = useInstitution();
  const { data: cases, isLoading } = useListCases();
  const { data: columns } = useListCustomColumns();

  const rotations = active?.rotations ?? [];
  const dateFormat = active?.dateFormat;
  const [rotationFilter, setRotationFilter] = useState<string>(ALL);
  const [monthFilter, setMonthFilter] = useState<string>(ALL);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CaseRecord | null>(null);
  const [pearlsRecord, setPearlsRecord] = useState<CaseRecord | null>(null);
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);

  const allCases = cases ?? [];
  const customColumns = useMemo(
    () =>
      [...(columns ?? [])]
        .sort((a, b) => Number(a.order - b.order))
        .filter((c) => c.visible),
    [columns],
  );

  const months = useMemo(() => {
    const set = new Set<string>();
    for (const record of allCases) {
      const key = record.monthKey || toMonthKey(record.date);
      if (key) set.add(key);
    }
    return [...set].sort((a, b) => b.localeCompare(a));
  }, [allCases]);

  const filtered = useMemo(() => {
    return allCases
      .filter((record) =>
        rotationFilter === ALL
          ? true
          : record.rotationId.toString() === rotationFilter,
      )
      .filter((record) => {
        if (monthFilter === ALL) return true;
        return (record.monthKey || toMonthKey(record.date)) === monthFilter;
      })
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return Number(a.seqNo - b.seqNo);
      });
  }, [allCases, rotationFilter, monthFilter]);

  const activeRotationId =
    rotationFilter !== ALL ? BigInt(rotationFilter) : (rotations[0]?.id ?? 0n);
  const activeMonthKey = monthFilter !== ALL ? monthFilter : "";

  const nextSeqNo = useMemo(() => {
    const inScope = allCases.filter(
      (record) =>
        record.rotationId === activeRotationId &&
        (activeMonthKey
          ? (record.monthKey || toMonthKey(record.date)) === activeMonthKey
          : true),
    );
    const max = inScope.reduce(
      (acc, record) => (record.seqNo > acc ? record.seqNo : acc),
      0n,
    );
    return max + 1n;
  }, [allCases, activeRotationId, activeMonthKey]);

  const rotationName = (id: bigint) =>
    rotations.find((r) => r.id === id)?.name ?? "Unassigned rotation";

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (record: CaseRecord) => {
    setEditing(record);
    setFormOpen(true);
  };

  return (
    <section data-ocid="logbook.page" className="animate-fade-up">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
            <BookOpen className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-primary">
              Operative Record
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Case Logbook
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Log, edit and review every operative case with the ten-column
              surgical schema.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link to="/print" data-ocid="logbook.print_button">
              <Printer className="size-4" aria-hidden="true" />
              Print logbook
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setColumnsOpen(true)}
            data-ocid="logbook.customize_columns_button"
          >
            <Columns3 className="size-4" aria-hidden="true" />
            Customize columns
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setBulkOpen(true)}
            data-ocid="logbook.bulk_import_button"
          >
            <Upload className="size-4" aria-hidden="true" />
            Bulk import
          </Button>
          <Button
            type="button"
            onClick={openNew}
            data-ocid="logbook.add_case_button"
          >
            <Plus className="size-4" aria-hidden="true" />
            Log case
          </Button>
        </div>
      </div>

      <div className="gold-rule mb-6" />

      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="grid gap-1.5">
          <span className="text-xs uppercase tracking-wider text-muted-foreground">
            Rotation hospital
          </span>
          <Select value={rotationFilter} onValueChange={setRotationFilter}>
            <SelectTrigger data-ocid="logbook.rotation_filter" className="w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All rotations</SelectItem>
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
          <span className="text-xs uppercase tracking-wider text-muted-foreground">
            Month
          </span>
          <Select value={monthFilter} onValueChange={setMonthFilter}>
            <SelectTrigger data-ocid="logbook.month_filter" className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All months</SelectItem>
              {months.map((month) => (
                <SelectItem key={month} value={month}>
                  {formatMonthKey(month)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <p className="nums-tabular ml-auto text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">
            {formatCount(filtered.length)}
          </span>{" "}
          {filtered.length === 1 ? "case" : "cases"}
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-elevated">
        {isLoading ? (
          <div data-ocid="logbook.loading_state" className="grid gap-2 p-4">
            {Array.from({ length: 6 }, (_, i) => `row-${i}`).map((id) => (
              <Skeleton key={id} className="h-10 w-full" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div
            data-ocid="logbook.empty_state"
            className="flex flex-col items-center gap-3 px-6 py-16 text-center"
          >
            <span className="flex size-14 items-center justify-center rounded-full border border-border bg-muted/50 text-muted-foreground">
              <BookOpen className="size-6" aria-hidden="true" />
            </span>
            <p className="font-display text-base font-semibold text-foreground">
              No cases logged yet
            </p>
            <p className="max-w-sm text-sm text-muted-foreground">
              {allCases.length === 0
                ? "Start your operative record by logging your first case."
                : "No cases match the selected rotation and month."}
            </p>
            <Button
              type="button"
              onClick={openNew}
              data-ocid="logbook.empty_add_button"
            >
              <Plus className="size-4" aria-hidden="true" />
              Log your first case
            </Button>
          </div>
        ) : (
          <Table data-ocid="logbook.table">
            <TableHeader className="sticky top-0 z-10 bg-card">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-14 text-right">No.</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>MRN</TableHead>
                <TableHead className="text-right">Age</TableHead>
                <TableHead>Sex</TableHead>
                <TableHead>Diagnosis</TableHead>
                <TableHead>Procedure</TableHead>
                <TableHead className="text-center">IV't</TableHead>
                <TableHead>Outcome</TableHead>
                <TableHead>Signature</TableHead>
                {customColumns.map((column) => (
                  <TableHead key={column.id.toString()}>
                    {column.header}
                  </TableHead>
                ))}
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((record, index) => (
                <TableRow
                  key={record.id.toString()}
                  data-ocid={`logbook.row.${index + 1}`}
                  className={
                    record.emergency
                      ? "border-l-2 border-l-destructive bg-destructive/5"
                      : "border-l-2 border-l-transparent"
                  }
                >
                  <TableCell className="nums-tabular text-right font-semibold text-foreground">
                    {formatSeqNo(record.seqNo)}
                  </TableCell>
                  <TableCell className="nums-tabular text-foreground">
                    {formatDate(record.date, dateFormat)}
                  </TableCell>
                  <TableCell className="nums-tabular text-muted-foreground">
                    {record.mrn || "—"}
                  </TableCell>
                  <TableCell className="nums-tabular text-right text-foreground">
                    {record.age || "—"}
                  </TableCell>
                  <TableCell className="text-foreground">
                    {record.sex}
                  </TableCell>
                  <TableCell
                    className="max-w-[16rem] truncate text-foreground"
                    title={record.diagnosis}
                  >
                    {record.diagnosis}
                  </TableCell>
                  <TableCell
                    className="max-w-[16rem] truncate text-foreground"
                    title={record.procedure}
                  >
                    {record.procedure}
                  </TableCell>
                  <TableCell className="text-center">
                    <InvolvementBadge
                      involvement={record.involvement}
                      emergency={record.emergency}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col items-start gap-1">
                      <OutcomePill outcome={record.outcome} />
                      {record.emergency ? <EmergencyFlag /> : null}
                    </div>
                  </TableCell>
                  <TableCell
                    className="max-w-[12rem] truncate text-muted-foreground"
                    title={record.signature}
                  >
                    {record.signature || "—"}
                  </TableCell>
                  {customColumns.map((column) => (
                    <TableCell
                      key={column.id.toString()}
                      className="max-w-[12rem] truncate text-muted-foreground"
                    >
                      {customValue(record, column) || "—"}
                    </TableCell>
                  ))}
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        onClick={() => setPearlsRecord(record)}
                        aria-label={`Operative pearls for case ${formatSeqNo(record.seqNo)}`}
                        data-ocid={`logbook.pearls_button.${index + 1}`}
                      >
                        <Sparkles className="size-4" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        onClick={() => openEdit(record)}
                        aria-label={`Edit case ${formatSeqNo(record.seqNo)}`}
                        data-ocid={`logbook.edit_button.${index + 1}`}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </Button>
                      <DeleteCaseButton record={record} index={index} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <p className="mt-3 text-xs text-muted-foreground">
        Showing{" "}
        {rotationFilter === ALL
          ? "all rotations"
          : rotationName(activeRotationId)}
        {monthFilter !== ALL ? ` · ${formatMonthKey(monthFilter)}` : ""}
      </p>

      <CaseFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        editing={editing}
        rotationId={activeRotationId}
        monthKey={activeMonthKey}
        nextSeqNo={nextSeqNo}
        customColumns={customColumns}
      />
      <PearlsDrawer
        record={pearlsRecord}
        onOpenChange={(open) => {
          if (!open) setPearlsRecord(null);
        }}
      />
      <CustomizeColumnsDialog
        open={columnsOpen}
        onOpenChange={setColumnsOpen}
        columns={columns ?? []}
      />
      <BulkImportDialog
        open={bulkOpen}
        onOpenChange={setBulkOpen}
        rotations={rotations}
        defaultRotationId={activeRotationId}
        cases={allCases}
      />
    </section>
  );
}

function customValue(record: CaseRecord, column: CustomColumn): string {
  const entry = record.customValues.find(([id]) => id === column.id);
  return entry?.[1] ?? "";
}

function DeleteCaseButton({
  record,
  index,
}: {
  record: CaseRecord;
  index: number;
}) {
  const deleteCase = useDeleteCase();
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="destructive"
          size="sm"
          className="h-8"
          onClick={() => deleteCase.mutate(record.id)}
          disabled={deleteCase.isPending}
          data-ocid={`logbook.confirm_delete_button.${index + 1}`}
        >
          Delete
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8"
          onClick={() => setConfirming(false)}
          data-ocid={`logbook.cancel_delete_button.${index + 1}`}
        >
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="size-8 text-destructive hover:text-destructive"
      onClick={() => setConfirming(true)}
      aria-label={`Delete case ${formatSeqNo(record.seqNo)}`}
      data-ocid={`logbook.delete_button.${index + 1}`}
    >
      <Trash2 className="size-4" aria-hidden="true" />
    </Button>
  );
}
