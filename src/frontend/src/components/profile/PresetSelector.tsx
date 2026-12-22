import {
  INSTITUTION_PRESETS,
  type PresetId,
  getPreset,
} from "@/lib/institution-presets";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface PresetSelectorProps {
  value: PresetId;
  onSelect: (id: PresetId) => void;
  ocidPrefix?: string;
}

/**
 * Institutional preset picker. Renders each preset as a selectable tile so the
 * trainee can see the region and what the preset fills before applying it.
 */
export function PresetSelector({
  value,
  onSelect,
  ocidPrefix = "profile",
}: PresetSelectorProps) {
  return (
    <fieldset className="grid gap-2">
      <legend className="micro-label mb-1 text-foreground/80">
        Load institutional preset
      </legend>
      <div
        className="grid gap-2 sm:grid-cols-2"
        data-ocid={`${ocidPrefix}.preset.list`}
      >
        {INSTITUTION_PRESETS.map((preset, index) => {
          const selected = preset.id === value;
          return (
            <button
              key={preset.id}
              type="button"
              data-ocid={`${ocidPrefix}.preset.option.${index + 1}`}
              aria-pressed={selected}
              onClick={() => onSelect(preset.id)}
              className={cn(
                "group relative flex flex-col gap-1 rounded-lg border p-3 text-left transition-smooth outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                selected
                  ? "border-primary/60 bg-primary/5"
                  : "border-border bg-background/40 hover:border-primary/30 hover:bg-muted/40",
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-semibold text-foreground">
                  {preset.label}
                </span>
                {selected ? (
                  <span className="inline-flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-3" aria-hidden="true" />
                  </span>
                ) : null}
              </span>
              <span className="text-[0.6rem] font-semibold uppercase tracking-wider text-primary/80">
                {preset.region}
              </span>
              <span className="text-xs leading-snug text-muted-foreground">
                {preset.description}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground">
        Presets fill the fields below. Your name and registration ID are never
        overwritten.
      </p>
    </fieldset>
  );
}

/** Human label for the currently selected preset. */
export function presetLabel(id: PresetId): string {
  return getPreset(id).label;
}
