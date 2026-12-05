"use client";

import { useMemo } from "react";

import {
  formatRange,
  parseRanges,
} from "@/registry/bases/radix/components/range-filter-logic";
import {
  TextField,
  type TextFieldProps,
} from "@/registry/bases/radix/components/text-field";
import { cn } from "@/registry/bases/radix/lib/utils";

export type { NumRange } from "@/registry/bases/radix/components/range-filter-logic";

export function RangeFilterInput({
  value,
  onChange,
  min,
  max,
  maxCount,
  noun = "number",
  error,
  className,
  ...rest
}: Omit<TextFieldProps, "type" | "mono" | "prefix" | "suffix"> & {
  min?: number;
  max?: number;
  /** Limit on how many numbers the ranges may select. */
  maxCount?: number;
  /** Singular noun for the count line ("round" gives "3 rounds"). */
  noun?: string;
}) {
  const parsed = useMemo(
    () => parseRanges(value, { min, max, maxCount }),
    [value, min, max, maxCount],
  );
  return (
    <div
      data-slot="range-filter-input"
      className={cn("grid min-w-0 gap-1.5", className)}
    >
      <TextField
        placeholder="e.g. 1-5, 8, 10-12"
        {...rest}
        value={value}
        onChange={onChange}
        clearable
        mono
        inputMode="numeric"
        error={error ?? (parsed.ok ? null : parsed.message)}
      />
      {parsed.ok && parsed.ranges.length > 0 ? (
        <div
          aria-live="polite"
          className="flex min-w-0 flex-wrap items-center gap-1"
        >
          {parsed.ranges.map((r) => (
            <span
              key={`${r.from}-${r.to}`}
              className="rounded-md border border-edge bg-muted/60 px-1.5 py-0.5 font-mono text-xs tabular-nums"
            >
              {formatRange(r)}
            </span>
          ))}
          <span className="text-xs text-muted-foreground tabular-nums">
            {parsed.count} {noun}
            {parsed.count === 1 ? "" : "s"}
          </span>
        </div>
      ) : null}
    </div>
  );
}
