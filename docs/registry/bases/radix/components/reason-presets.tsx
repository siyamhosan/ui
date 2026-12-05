"use client";

import { CheckIcon } from "lucide-react";

import {
  isPresetOn,
  type ReasonPreset,
  togglePreset,
} from "@/registry/bases/radix/components/reason-presets-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Toggle } from "@/registry/bases/radix/ui/toggle";

export type { ReasonPreset } from "@/registry/bases/radix/components/reason-presets-logic";

export function ReasonPresets({
  presets,
  value,
  onChange,
  label = "Ready-made reasons",
  disabled,
  className,
}: {
  presets: readonly ReasonPreset[];
  value: string;
  onChange(value: string): void;
  label?: string;
  disabled?: boolean;
  className?: string;
}) {
  if (presets.length === 0) return null;
  return (
    <fieldset
      data-slot="reason-presets"
      className={cn("grid gap-1.5 border-0 p-0", className)}
    >
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {presets.map((preset) => {
          const on = isPresetOn(value, preset);
          return (
            <Toggle
              key={preset.id}
              variant="outline"
              size="sm"
              pressed={on}
              disabled={disabled}
              title={preset.text}
              onPressedChange={() => onChange(togglePreset(value, preset))}
              className="h-auto min-h-8 rounded-full px-3 py-1 text-left font-normal whitespace-normal data-[state=on]:border-primary/50 data-[state=on]:bg-muted/60"
            >
              {on ? <CheckIcon aria-hidden className="size-3.5" /> : null}
              {preset.label}
            </Toggle>
          );
        })}
      </div>
    </fieldset>
  );
}
