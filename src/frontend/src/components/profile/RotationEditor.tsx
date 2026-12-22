import type { RotationHospital } from "@/backend";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

interface RotationEditorProps {
  rotations: RotationHospital[];
  onChange: (rotations: RotationHospital[]) => void;
  ocidPrefix?: string;
}

/** Editable list of rotation hospitals with add and remove controls. */
export function RotationEditor({
  rotations,
  onChange,
  ocidPrefix = "profile",
}: RotationEditorProps) {
  const [name, setName] = useState("");
  const [speciality, setSpeciality] = useState("");

  const updateRow = (id: bigint, key: "name" | "speciality", value: string) => {
    onChange(
      rotations.map((row) => (row.id === id ? { ...row, [key]: value } : row)),
    );
  };

  const removeRow = (id: bigint) => {
    onChange(rotations.filter((row) => row.id !== id));
  };

  const addRow = () => {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    const nextId =
      rotations.reduce((max, row) => (row.id > max ? row.id : max), 0n) + 1n;
    onChange([
      ...rotations,
      {
        id: nextId,
        name: trimmedName,
        speciality: speciality.trim(),
      },
    ]);
    setName("");
    setSpeciality("");
  };

  return (
    <div className="grid gap-4">
      <div className="hidden grid-cols-[1fr_1fr_auto] gap-3 px-1 text-[0.6rem] font-semibold uppercase tracking-wider text-muted-foreground sm:grid">
        <span>Hospital / Institution</span>
        <span>Rotation / Speciality</span>
        <span className="w-9 text-right">Remove</span>
      </div>

      {rotations.length === 0 ? (
        <div
          data-ocid={`${ocidPrefix}.rotations.empty_state`}
          className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border bg-muted/20 px-4 py-8 text-center"
        >
          <Building2 className="size-6 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            No rotations yet. Add the hospitals you rotate through below.
          </p>
        </div>
      ) : (
        <ul className="grid gap-2" data-ocid={`${ocidPrefix}.rotations.list`}>
          {rotations.map((row, index) => (
            <li
              key={row.id.toString()}
              data-ocid={`${ocidPrefix}.rotation.item.${index + 1}`}
              className="grid grid-cols-1 items-center gap-2 rounded-lg border border-border bg-background/40 p-2 sm:grid-cols-[1fr_1fr_auto] sm:gap-3"
            >
              <Input
                aria-label={`Hospital for rotation ${index + 1}`}
                data-ocid={`${ocidPrefix}.rotation.name_input.${index + 1}`}
                value={row.name}
                onChange={(event) =>
                  updateRow(row.id, "name", event.target.value)
                }
                placeholder="Hospital name"
                className="h-9 border-border bg-background/60"
              />
              <Input
                aria-label={`Speciality for rotation ${index + 1}`}
                data-ocid={`${ocidPrefix}.rotation.speciality_input.${index + 1}`}
                value={row.speciality}
                onChange={(event) =>
                  updateRow(row.id, "speciality", event.target.value)
                }
                placeholder="Speciality"
                className="h-9 border-border bg-background/60"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove rotation ${index + 1}`}
                data-ocid={`${ocidPrefix}.rotation.delete_button.${index + 1}`}
                onClick={() => removeRow(row.id)}
                className="justify-self-end text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="rounded-lg border border-border bg-muted/20 p-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:gap-3">
          <div className="grid gap-1.5">
            <Label
              htmlFor={`${ocidPrefix}-rotation-new-name`}
              className="micro-label text-foreground/80"
            >
              Add hospital
            </Label>
            <Input
              id={`${ocidPrefix}-rotation-new-name`}
              data-ocid={`${ocidPrefix}.rotation.new_name_input`}
              value={name}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addRow();
                }
              }}
              placeholder="e.g. General Surgery — GI & Endocrine"
              className="h-9 border-border bg-background/60"
            />
          </div>
          <div className="grid gap-1.5">
            <Label
              htmlFor={`${ocidPrefix}-rotation-new-speciality`}
              className="micro-label text-foreground/80"
            >
              Rotation / speciality
            </Label>
            <Input
              id={`${ocidPrefix}-rotation-new-speciality`}
              data-ocid={`${ocidPrefix}.rotation.new_speciality_input`}
              value={speciality}
              onChange={(event) => setSpeciality(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addRow();
                }
              }}
              placeholder="e.g. General Surgery"
              className="h-9 border-border bg-background/60"
            />
          </div>
          <Button
            type="button"
            data-ocid={`${ocidPrefix}.rotation.add_button`}
            onClick={addRow}
            disabled={!name.trim()}
            className="sm:mb-0"
          >
            <Plus className="size-4" />
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}
