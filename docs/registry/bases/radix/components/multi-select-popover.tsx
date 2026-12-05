"use client";

import type { Option } from "@/registry/bases/radix/components/option-card";

import { OptionCombobox } from "@/registry/bases/radix/components/combobox";
import {
  type FieldChrome,
  FormField,
} from "@/registry/bases/radix/components/form-field";
import { Button } from "@/registry/bases/radix/ui/button";

export function MultiSelectPopover({
  options,
  value,
  onChange,
  placeholder = "Select…",
  searchPlaceholder,
  allLabel = "All",
  maxChips,
  loading,
  onSearch,
  name,
  size,
  max,
  ...chrome
}: FieldChrome & {
  options: readonly Option[];
  value: string[];
  onChange(value: string[]): void;
  placeholder?: string;
  searchPlaceholder?: string;
  /** Name for "all selected" ("All teams"). */
  allLabel?: string;
  maxChips?: number;
  loading?: boolean;
  /** Async mode: query callback; client filtering is off. */
  onSearch?(query: string): void;
  name?: string;
  size?: "sm" | "default";
  /** Upper bound shown in the count and enforced on pick. */
  max?: number;
}) {
  const atMax = max !== undefined && value.length >= max;
  const pick = (next: string[]) =>
    onChange(max !== undefined ? next.slice(0, max) : next);
  return (
    <FormField {...chrome}>
      {({ id, ...aria }) => (
        <div data-slot="multi-select-popover" className="grid min-w-0 gap-1.5">
          <OptionCombobox
            id={id}
            name={name}
            multiple
            options={
              atMax
                ? options.map((o) =>
                    value.includes(o.value) ? o : { ...o, disabled: true },
                  )
                : options
            }
            value={value}
            onValueChange={pick}
            placeholder={placeholder}
            searchPlaceholder={searchPlaceholder}
            allLabel={allLabel}
            maxChips={maxChips}
            loading={loading}
            onSearch={onSearch}
            size={size}
            disabled={aria.disabled}
            invalid={!!aria["aria-invalid"]}
            describedBy={aria["aria-describedby"]}
          />
          <div className="flex min-h-6 items-center justify-between gap-2 text-xs text-muted-foreground">
            <span aria-live="polite" className="tabular-nums">
              {value.length} of {max ?? options.length} selected
            </span>
            {value.length > 0 && !aria.disabled ? (
              <Button
                type="button"
                size="xs"
                variant="ghost"
                onClick={() => onChange([])}
              >
                Clear
              </Button>
            ) : null}
          </div>
        </div>
      )}
    </FormField>
  );
}
