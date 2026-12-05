"use client";

import type { ComponentType } from "react";

import { Hint } from "@/registry/bases/radix/components/hint";
import { cn } from "@/registry/bases/radix/lib/utils";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/bases/radix/ui/toggle-group";

export type ViewToggleOption<V extends string> = {
  value: V;
  /** Accessible name, e.g. "Grid view". */
  label: string;
  icon: ComponentType<{ className?: string }>;
};

export function ViewToggle<V extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: V;
  onChange: (value: V) => void;
  options: readonly ViewToggleOption<V>[];
  /** Group name, e.g. "Layout". */
  label: string;
  className?: string;
}) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      value={value}
      aria-label={label}
      data-slot="view-toggle"
      className={cn("shrink-0", className)}
      onValueChange={(next) => {
        if (next) onChange(next as V);
      }}
    >
      {options.map(({ value: v, label: l, icon: Icon }) => (
        <Hint key={v} content={l}>
          {/* The tooltip trigger replaces the item's data-state, so selection is styled from aria-checked. */}
          <ToggleGroupItem
            value={v}
            aria-label={l}
            className="text-muted-foreground aria-checked:bg-accent aria-checked:text-primary"
          >
            <Icon aria-hidden className="size-4" />
          </ToggleGroupItem>
        </Hint>
      ))}
    </ToggleGroup>
  );
}
