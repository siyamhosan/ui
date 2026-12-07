"use client";

import { useState } from "react";

import {
  matchPreset,
  presetRange,
  rangeError,
  type RangePreset,
  type RangePresetItem,
  resolvePreset,
} from "@/registry/bases/radix/components/date-range-logic";
import {
  type DateTimeRange,
  DateTimeRangePicker,
  type DateTimeRangePickerProps,
} from "@/registry/bases/radix/components/date-time-picker";
import {
  type FieldChrome,
  FormField,
} from "@/registry/bases/radix/components/form-field";
import { SegmentedControl } from "@/registry/bases/radix/components/segmented-control";
import { cn } from "@/registry/bases/radix/lib/utils";

const PRESETS: RangePreset[] = ["24h", "7d", "30d"];

export type { RangePreset, RangePresetItem };

export type DateRangeFieldProps = FieldChrome &
  Pick<DateTimeRangePickerProps, "timeZone" | "clearable" | "min" | "max"> & {
    /** ISO strings for the start and end of the range. */
    value: DateTimeRange;
    onChange(value: DateTimeRange): void;
    /** Quick ranges to show: built-in `"24h"`, `"7d"` and `"30d"`, or custom items with a span in milliseconds. */
    presets?: readonly (RangePreset | RangePresetItem)[];
    /** Reference time for presets. Defaults to the clock at click time. */
    now?: Date;
  };

export function DateRangeField({
  value,
  onChange,
  presets = PRESETS,
  now,
  label,
  hideLabel,
  orientation,
  description,
  help,
  error,
  required,
  optional,
  hint,
  id,
  disabled,
  className,
  ...picker
}: DateRangeFieldProps) {
  const [stamp, setStamp] = useState(() => new Date());
  const items = presets.map(resolvePreset);
  const active = matchPreset(value, now ?? stamp, items);
  return (
    <div
      data-slot="date-range-field"
      className={cn("grid min-w-0 gap-2", className)}
    >
      <FormField
        {...{
          label,
          hideLabel,
          orientation,
          description,
          help,
          required,
          optional,
          hint,
          id,
          disabled,
        }}
        error={error ?? rangeError(value)}
      >
        {({ id: controlId, ...aria }) => (
          <DateTimeRangePicker
            {...picker}
            id={controlId}
            value={value}
            onChange={onChange}
            disabled={disabled}
            invalid={!!aria["aria-invalid"]}
            required={!!aria["aria-required"]}
            describedBy={aria["aria-describedby"]}
            labelledBy={aria.labelId}
          />
        )}
      </FormField>
      <SegmentedControl
        label="Quick ranges"
        value={active}
        disabled={disabled}
        options={items.map((p) => ({ value: p.value, label: p.label }))}
        onChange={(v) => {
          const item = items.find((p) => p.value === v);
          if (!item) return;
          const at = now ?? new Date();
          setStamp(at);
          onChange(presetRange(item, at));
        }}
      />
    </div>
  );
}
