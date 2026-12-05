"use client";

import { useState } from "react";

import {
  matchPreset,
  PRESET_LABEL,
  presetRange,
  rangeError,
  type RangePreset,
} from "@/registry/bases/radix/components/date-range-logic";
import {
  DateTimeRangeField,
  type DateTimeRangeFieldProps,
} from "@/registry/bases/radix/components/datetime-field";
import { SegmentedControl } from "@/registry/bases/radix/components/segmented-control";
import { cn } from "@/registry/bases/radix/lib/utils";

const PRESETS: RangePreset[] = ["24h", "7d", "30d"];

export function DateRangeField({
  value,
  onChange,
  presets = PRESETS,
  now,
  error,
  disabled,
  className,
  ...field
}: DateTimeRangeFieldProps & {
  presets?: readonly RangePreset[];
  /** Reference time for presets. Defaults to the clock at click time. */
  now?: Date;
}) {
  // Clock used to highlight the matching preset; moves forward on each pick.
  const [stamp, setStamp] = useState(() => new Date());
  const active = matchPreset(value, now ?? stamp);
  return (
    <div
      data-slot="date-range-field"
      className={cn("grid min-w-0 gap-2", className)}
    >
      <DateTimeRangeField
        {...field}
        value={value}
        onChange={onChange}
        disabled={disabled}
        error={error ?? rangeError(value)}
      />
      <SegmentedControl
        label="Quick ranges"
        value={active}
        disabled={disabled}
        options={presets.map((p) => ({ value: p, label: PRESET_LABEL[p] }))}
        onChange={(p) => {
          const at = now ?? new Date();
          setStamp(at);
          onChange(presetRange(p, at));
        }}
      />
    </div>
  );
}
