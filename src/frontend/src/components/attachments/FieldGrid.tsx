import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface FieldDef {
  key: string;
  label: string;
  placeholder?: string;
  type?: "text" | "month" | "date";
  className?: string;
}

interface FieldGridProps {
  ocid: string;
  fields: FieldDef[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  disabled?: boolean;
}

export function FieldGrid({
  ocid,
  fields,
  values,
  onChange,
  disabled,
}: FieldGridProps) {
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
      {fields.map((field) => {
        const inputId = `${ocid}.${field.key}`;
        const isTemporal = field.type === "month" || field.type === "date";
        return (
          <div
            key={field.key}
            className={cn("flex min-w-0 flex-col gap-1.5", field.className)}
          >
            <Label
              htmlFor={inputId}
              className="micro-label text-muted-foreground"
            >
              {field.label}
            </Label>
            <Input
              id={inputId}
              type={field.type ?? "text"}
              value={values[field.key] ?? ""}
              placeholder={field.placeholder}
              disabled={disabled}
              onChange={(event) => onChange(field.key, event.target.value)}
              data-ocid={`${ocid}.input`}
              className={cn(
                "h-9 rounded-[8px] border-input bg-background/60 text-sm shadow-none transition-smooth focus-visible:border-primary/60 focus-visible:ring-1 focus-visible:ring-primary/40",
                isTemporal && "nums-tabular font-mono text-xs",
              )}
            />
          </div>
        );
      })}
    </div>
  );
}

interface DraftPanelProps {
  ocid: string;
  title: string;
  fields: FieldDef[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onSave: () => void;
  onCancel: () => void;
  isSaving: boolean;
  error: string | null;
}

export function DraftPanel({
  ocid,
  title,
  fields,
  values,
  onChange,
  onSave,
  onCancel,
  isSaving,
  error,
}: DraftPanelProps) {
  return (
    <div
      data-ocid={`${ocid}.draft_panel`}
      className="relative border-b border-border bg-muted/30 px-4 py-4"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-primary/70 to-transparent"
      />
      <div className="mb-3 flex items-center gap-2">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
        <p className="micro-label text-primary">{title}</p>
      </div>
      <FieldGrid
        ocid={ocid}
        fields={fields}
        values={values}
        onChange={onChange}
        disabled={isSaving}
      />
      {error && (
        <p
          data-ocid={`${ocid}.save_error`}
          className="mt-3 flex items-center gap-1.5 text-xs font-medium text-destructive"
        >
          <span
            aria-hidden="true"
            className="size-1 rounded-full bg-destructive"
          />
          {error}
        </p>
      )}
      <div className="mt-4 flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onCancel}
          data-ocid={`${ocid}.cancel_button`}
          className="h-8 rounded-[8px] text-muted-foreground hover:text-foreground"
        >
          Cancel
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={onSave}
          disabled={isSaving}
          data-ocid={`${ocid}.submit_button`}
          className="h-8 rounded-[8px] px-3.5 font-medium shadow-panel transition-smooth active:scale-[0.99]"
        >
          {isSaving ? "Saving…" : "Add entry"}
        </Button>
      </div>
    </div>
  );
}
