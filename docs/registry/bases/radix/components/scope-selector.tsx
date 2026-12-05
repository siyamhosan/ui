"use client";

import { useEffect, useRef } from "react";

import {
  ALL_SCOPES,
  normalizeScope,
  presentationFor,
  scopeCorrection,
  type ScopeOption,
} from "@/registry/bases/radix/components/scope-selector-logic";
import { SegmentedControl } from "@/registry/bases/radix/components/segmented-control";
import { SelectField } from "@/registry/bases/radix/components/select-field";
import { cn } from "@/registry/bases/radix/lib/utils";

export type { ScopeOption } from "@/registry/bases/radix/components/scope-selector-logic";

export type ScopeSelectorProps = {
  /** Names the control: "Phase", "Group", "Season". */
  label: string;
  options: readonly ScopeOption[];
  /** "" is every scope. */
  value: string;
  onChange(value: string): void;
  /** Label of the all-scopes choice. Omit to require a specific scope. */
  allLabel?: string;
  /** auto: segmented buttons up to 4 options, a select beyond. */
  mode?: "auto" | "segmented" | "select";
  disabled?: boolean;
  disabledReason?: string;
  /** Keep the label for screen readers only, when a nearby heading already says what it scopes. */
  hideLabel?: boolean;
  className?: string;
};

// The fallback is reported through onChange, so the page filters by the scope shown.
export function ScopeSelector({
  label,
  options,
  value,
  onChange,
  allLabel,
  mode = "auto",
  disabled,
  disabledReason,
  hideLabel = false,
  className,
}: ScopeSelectorProps) {
  const allowAll = allLabel !== undefined;
  const current = normalizeScope(value, options, allowAll);
  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  });
  const correction = scopeCorrection(value, options, allowAll);
  useEffect(() => {
    if (correction !== null) latest.current(correction);
  }, [correction]);
  const present = presentationFor(options.length + (allowAll ? 1 : 0), mode);
  const off = disabled || Boolean(disabledReason);
  return (
    <div data-slot="scope-selector" className={cn("min-w-0", className)}>
      {present === "segmented" ? (
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {hideLabel ? null : (
            <span className="text-xs font-medium text-muted-foreground">
              {label}
            </span>
          )}
          <SegmentedControl
            label={label}
            size="sm"
            value={current}
            onChange={onChange}
            disabled={off}
            options={[
              ...(allowAll ? [{ value: ALL_SCOPES, label: allLabel }] : []),
              ...options,
            ]}
          />
          {disabledReason ? (
            <span className="text-xs text-muted-foreground">
              {disabledReason}
            </span>
          ) : null}
        </div>
      ) : (
        <SelectField
          label={label}
          hideLabel={hideLabel}
          size="sm"
          options={options.map((o) => ({
            value: o.value,
            label: o.label,
            meta: o.count,
            disabled: o.disabled,
          }))}
          value={current}
          onChange={onChange}
          emptyLabel={allLabel}
          disabled={off}
          description={disabledReason}
        />
      )}
    </div>
  );
}
