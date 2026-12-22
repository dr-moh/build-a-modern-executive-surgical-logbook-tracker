import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import type { ReactNode } from "react";

export interface ColumnDef {
  key: string;
  label: string;
  className?: string;
}

interface EditableTableProps {
  /** Stable ocid prefix, e.g. `attachments`. */
  ocid: string;
  columns: ColumnDef[];
  rows: { id: bigint }[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  emptyTitle: string;
  emptyDescription: string;
  emptyIcon: ReactNode;
  addLabel: string;
  onAdd: () => void;
  renderCells: (row: { id: bigint }, index: number) => ReactNode;
  renderEditor: (row: { id: bigint }, index: number) => ReactNode;
  editingId: bigint | null;
  onEdit: (id: bigint) => void;
  onCancel: () => void;
  onSave: () => void;
  onDelete: (id: bigint) => void;
  isSaving: boolean;
  isDeleting: boolean;
  saveError: string | null;
}

export function EditableTable({
  ocid,
  columns,
  rows,
  isLoading,
  isError,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  addLabel,
  onAdd,
  renderCells,
  renderEditor,
  editingId,
  onEdit,
  onCancel,
  onSave,
  onDelete,
  isSaving,
  isDeleting,
  saveError,
}: EditableTableProps) {
  const columnCount = columns.length + 1;

  return (
    <div className="overflow-hidden rounded-[10px] border border-border bg-card shadow-panel">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
        <p className="micro-label flex items-center gap-2 text-muted-foreground">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-success"
          />
          <span className="nums-tabular font-mono text-[0.6875rem] tracking-normal">
            {rows.length}
          </span>
          {rows.length === 1 ? "entry" : "entries"}
        </p>
        <Button
          type="button"
          size="sm"
          onClick={onAdd}
          data-ocid={`${ocid}.add_button`}
          className="h-8 gap-1.5 rounded-[8px] px-3 font-medium shadow-panel transition-smooth active:scale-[0.99]"
        >
          <Plus className="size-3.5" strokeWidth={2} />
          {addLabel}
        </Button>
      </div>

      {isLoading ? (
        <div
          data-ocid={`${ocid}.loading_state`}
          className="space-y-2 p-4"
          aria-busy="true"
        >
          {Array.from({ length: 4 }, (_, i) => `skeleton-${i}`).map((id) => (
            <div
              key={id}
              className="flex items-center gap-3 rounded-[8px] border border-border/60 bg-muted/30 px-3 py-2.5"
            >
              <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-primary/50" />
              <span className="h-2.5 w-16 animate-pulse rounded-full bg-muted-foreground/20" />
              <span className="h-2.5 flex-1 animate-pulse rounded-full bg-muted-foreground/15" />
              <span className="h-2.5 w-20 animate-pulse rounded-full bg-muted-foreground/10" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div
          data-ocid={`${ocid}.error_state`}
          className="flex flex-col items-center gap-3 px-6 py-12 text-center"
        >
          <span className="flex size-12 items-center justify-center rounded-full border border-destructive/30 bg-destructive/10 text-destructive">
            <X className="size-5" strokeWidth={1.5} />
          </span>
          <p className="text-sm text-muted-foreground">
            We couldn&apos;t load these records.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRetry}
            data-ocid={`${ocid}.retry_button`}
            className="h-8 rounded-[8px] border-border"
          >
            Try again
          </Button>
        </div>
      ) : rows.length === 0 ? (
        <div
          data-ocid={`${ocid}.empty_state`}
          className="flex flex-col items-center gap-3 px-6 py-14 text-center"
        >
          <span className="relative flex size-14 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground">
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full border border-primary/20"
            />
            {emptyIcon}
          </span>
          <p className="font-display text-base font-semibold tracking-tight text-foreground">
            {emptyTitle}
          </p>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            {emptyDescription}
          </p>
          <Button
            type="button"
            size="sm"
            onClick={onAdd}
            data-ocid={`${ocid}.empty_add_button`}
            className="mt-1 h-8 gap-1.5 rounded-[8px] px-3 font-medium shadow-panel transition-smooth active:scale-[0.99]"
          >
            <Plus className="size-3.5" strokeWidth={2} />
            {addLabel}
          </Button>
        </div>
      ) : (
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-muted/50 backdrop-blur">
            <TableRow className="border-border hover:bg-transparent">
              {columns.map((col) => (
                <TableHead
                  key={col.key}
                  className={cn(
                    "micro-label h-9 text-muted-foreground",
                    col.className,
                  )}
                >
                  {col.label}
                </TableHead>
              ))}
              <TableHead className="micro-label h-9 w-[1%] text-right text-muted-foreground">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, index) => {
              const isEditing = editingId === row.id;
              return (
                <TableRow
                  key={row.id.toString()}
                  data-ocid={`${ocid}.row.${index + 1}`}
                  className={cn(
                    "border-border/70 transition-smooth hover:bg-muted/30",
                    isEditing && "bg-primary/5 hover:bg-primary/5",
                  )}
                >
                  {isEditing ? (
                    <TableCell colSpan={columnCount} className="p-0">
                      <div className="flex flex-col gap-3 p-4">
                        {renderEditor(row, index)}
                        {saveError && (
                          <p
                            data-ocid={`${ocid}.save_error`}
                            className="flex items-center gap-1.5 text-xs font-medium text-destructive"
                          >
                            <span
                              aria-hidden="true"
                              className="size-1 rounded-full bg-destructive"
                            />
                            {saveError}
                          </p>
                        )}
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={onCancel}
                            data-ocid={`${ocid}.cancel_button.${index + 1}`}
                            className="h-8 rounded-[8px] text-muted-foreground hover:text-foreground"
                          >
                            <X className="size-3.5" />
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            onClick={onSave}
                            disabled={isSaving}
                            data-ocid={`${ocid}.save_button.${index + 1}`}
                            className="h-8 rounded-[8px] px-3.5 font-medium shadow-panel transition-smooth active:scale-[0.99]"
                          >
                            {isSaving ? "Saving…" : "Save changes"}
                          </Button>
                        </div>
                      </div>
                    </TableCell>
                  ) : (
                    <>
                      {renderCells(row, index)}
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-0.5">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Edit row"
                            onClick={() => onEdit(row.id)}
                            data-ocid={`${ocid}.edit_button.${index + 1}`}
                            className="size-8 rounded-[8px] text-muted-foreground transition-smooth hover:bg-primary/10 hover:text-primary"
                          >
                            <Pencil className="size-3.5" strokeWidth={1.75} />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Delete row"
                            onClick={() => onDelete(row.id)}
                            disabled={isDeleting}
                            data-ocid={`${ocid}.delete_button.${index + 1}`}
                            className="size-8 rounded-[8px] text-muted-foreground transition-smooth hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="size-3.5" strokeWidth={1.75} />
                          </Button>
                        </div>
                      </TableCell>
                    </>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
