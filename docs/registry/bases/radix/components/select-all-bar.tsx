"use client";

import { useId } from "react";

import { Hint } from "@/registry/bases/radix/components/hint";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Checkbox } from "@/registry/bases/radix/ui/checkbox";
import { Label } from "@/registry/bases/radix/ui/label";

export type SelectAllState = boolean | "indeterminate";

export function SelectAllCheckbox({
  state,
  onToggle,
  label = "Select all on page",
  disabled,
  className,
}: {
  state: SelectAllState;
  /** Called with the desired new state: true selects the page, false clears it. */
  onToggle: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <Hint content={label}>
      <Checkbox
        data-slot="select-all-checkbox"
        checked={state}
        disabled={disabled}
        aria-label={label}
        onCheckedChange={(checked) => onToggle(checked === true)}
        className={className}
      />
    </Hint>
  );
}

export function SelectAllBar({
  state,
  selectedCount,
  total,
  label,
  onToggle,
  className,
}: {
  state: SelectAllState;
  selectedCount: number;
  /** Rows on this page. */
  total: number;
  /** Plural noun, e.g. "projects". */
  label: string;
  /** Called with the desired new state: true selects the page, false clears it. */
  onToggle: (checked: boolean) => void;
  className?: string;
}) {
  const id = useId();
  return (
    <div
      data-slot="select-all-bar"
      className={cn(
        "flex h-8 min-w-0 items-center gap-3 rounded-lg border border-edge bg-muted/30 px-3 text-xs text-muted-foreground",
        className,
      )}
    >
      <Checkbox
        id={id}
        checked={state}
        disabled={total === 0}
        aria-label={`Select all ${total} ${label} on this page`}
        onCheckedChange={(checked) => onToggle(checked === true)}
      />
      <Label
        htmlFor={id}
        aria-live="polite"
        className="min-w-0 flex-1 cursor-pointer truncate text-xs font-normal text-muted-foreground tabular-nums"
      >
        {selectedCount > 0
          ? `${selectedCount} selected`
          : `Select all ${total} on this page`}
      </Label>
    </div>
  );
}
