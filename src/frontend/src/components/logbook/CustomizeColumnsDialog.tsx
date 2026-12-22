import type { CustomColumn } from "@/backend";
import { useInstitution } from "@/components/InstitutionProvider";
import { SutureIcon } from "@/components/icons/SurgicalIcons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  useAddCustomColumn,
  useDeleteCustomColumn,
  useUpdateCustomColumn,
} from "@/hooks/useQueries";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";

export function CustomizeColumnsDialog({
  open,
  onOpenChange,
  columns,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  columns: CustomColumn[];
}) {
  const addColumn = useAddCustomColumn();
  const updateColumn = useUpdateCustomColumn();
  const deleteColumn = useDeleteCustomColumn();
  const { active } = useInstitution();
  const institutionId = active?.id ?? 0n;
  const [newHeader, setNewHeader] = useState("");
  const [error, setError] = useState<string | null>(null);

  const ordered = [...columns].sort((a, b) => Number(a.order - b.order));

  const handleAdd = (event: React.FormEvent) => {
    event.preventDefault();
    const header = newHeader.trim();
    if (!header) return;
    setError(null);
    const nextOrder = ordered.length
      ? ordered[ordered.length - 1].order + 1n
      : 0n;
    addColumn.mutate(
      { header, order: nextOrder, visible: true, institutionId },
      {
        onSuccess: () => setNewHeader(""),
        onError: (err) =>
          setError(
            err instanceof Error ? err.message : "Could not add column.",
          ),
      },
    );
  };

  const persist = (column: CustomColumn, patch: Partial<CustomColumn>) => {
    updateColumn.mutate({
      id: column.id,
      input: {
        header: patch.header ?? column.header,
        order: patch.order ?? column.order,
        visible: patch.visible ?? column.visible,
        institutionId: column.institutionId,
      },
    });
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= ordered.length) return;
    const current = ordered[index];
    const swap = ordered[target];
    persist(current, { order: swap.order });
    persist(swap, { order: current.order });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-ocid="logbook.columns_modal"
        className="max-h-[90vh] overflow-y-auto border-border bg-card shadow-panel sm:max-w-lg"
      >
        <DialogHeader>
          <p className="micro-label text-primary">Case schema</p>
          <DialogTitle className="font-display tracking-tight">
            Customize columns
          </DialogTitle>
          <DialogDescription>
            Add your own columns, rename headers, reorder or hide them. Stored
            values are always preserved.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleAdd} className="flex gap-2">
          <Input
            value={newHeader}
            onChange={(e) => setNewHeader(e.target.value)}
            placeholder="New column header, e.g. Blood Loss"
            data-ocid="logbook.columns.new_input"
          />
          <Button
            type="submit"
            disabled={addColumn.isPending || !newHeader.trim()}
            data-ocid="logbook.columns.add_button"
          >
            {addColumn.isPending ? (
              <Loader2
                className="size-4 motion-safe:animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Plus className="size-4" aria-hidden="true" />
            )}
            Add
          </Button>
        </form>

        {error ? (
          <p
            data-ocid="logbook.columns.error_state"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}

        <div className="grid gap-2">
          {ordered.length === 0 ? (
            <div
              data-ocid="logbook.columns.empty_state"
              className="flex flex-col items-center gap-2 rounded-md border border-dashed border-border bg-muted/20 px-3 py-8 text-center"
            >
              <span className="flex size-12 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
                <SutureIcon className="size-6" />
              </span>
              <p className="text-sm font-medium text-foreground">
                No custom columns yet
              </p>
              <p className="max-w-xs text-xs text-muted-foreground">
                Add a column above to extend the operative schema with your own
                fields.
              </p>
            </div>
          ) : (
            ordered.map((column, index) => (
              <div
                key={column.id.toString()}
                data-ocid={`logbook.columns.item.${index + 1}`}
                className="flex items-center gap-2 rounded-md border border-border bg-card px-2 py-1.5"
              >
                <Input
                  defaultValue={column.header}
                  onBlur={(e) => {
                    const header = e.target.value.trim();
                    if (header && header !== column.header) {
                      persist(column, { header });
                    }
                  }}
                  data-ocid={`logbook.columns.header_input.${index + 1}`}
                  className="h-8 flex-1 border-transparent bg-transparent shadow-none"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  aria-label={`Move ${column.header} up`}
                  data-ocid={`logbook.columns.up_button.${index + 1}`}
                >
                  <ArrowUp className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  onClick={() => move(index, 1)}
                  disabled={index === ordered.length - 1}
                  aria-label={`Move ${column.header} down`}
                  data-ocid={`logbook.columns.down_button.${index + 1}`}
                >
                  <ArrowDown className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  onClick={() => persist(column, { visible: !column.visible })}
                  aria-label={
                    column.visible
                      ? `Hide ${column.header}`
                      : `Show ${column.header}`
                  }
                  data-ocid={`logbook.columns.visibility_button.${index + 1}`}
                >
                  {column.visible ? (
                    <Eye className="size-4" aria-hidden="true" />
                  ) : (
                    <EyeOff
                      className="size-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8 text-destructive hover:text-destructive"
                  onClick={() => deleteColumn.mutate(column.id)}
                  aria-label={`Delete ${column.header}`}
                  data-ocid={`logbook.columns.delete_button.${index + 1}`}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
