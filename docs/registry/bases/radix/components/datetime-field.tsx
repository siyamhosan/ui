"use client";

import {
  DateTimePicker,
  type DateTimePickerProps,
  type DateTimeRange,
  DateTimeRangePicker,
  type DateTimeRangePickerProps,
} from "@/registry/bases/radix/components/date-time-picker";
import {
  type FieldChrome,
  FormField,
} from "@/registry/bases/radix/components/form-field";
import {
  TimePicker,
  type TimePickerProps,
} from "@/registry/bases/radix/components/time-picker";

export type { DateTimeRange } from "@/registry/bases/radix/components/date-time-picker";

type Passthrough = "timeZone" | "clearable" | "min" | "max" | "name";

export type DateTimeFieldProps = FieldChrome &
  Pick<DateTimePickerProps, Passthrough | "placeholder" | "minuteStep"> & {
    /** UTC ISO string (as stored by the API). */
    value: string | undefined;
    onChange(value: string | undefined): void;
  };

export function DateTimeField({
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
  value,
  onChange,
  ...picker
}: DateTimeFieldProps) {
  return (
    <FormField
      {...{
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
      }}
    >
      {({ id: controlId, ...aria }) => (
        <DateTimePicker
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
  );
}

export type TimeFieldProps = FieldChrome &
  Pick<TimePickerProps, "value" | "onChange" | "hour12" | "clearable">;

export function TimeField({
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
}: TimeFieldProps) {
  return (
    <FormField
      {...{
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
      }}
    >
      {({ id: controlId, ...aria }) => (
        <TimePicker
          {...picker}
          id={controlId}
          disabled={disabled}
          invalid={!!aria["aria-invalid"]}
          required={!!aria["aria-required"]}
          describedBy={aria["aria-describedby"]}
          labelledBy={aria.labelId}
        />
      )}
    </FormField>
  );
}

export type DateTimeRangeFieldProps = FieldChrome &
  Pick<DateTimeRangePickerProps, Passthrough> & {
    value: DateTimeRange;
    onChange(value: DateTimeRange): void;
  };

export function DateTimeRangeField({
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
  value,
  onChange,
  ...picker
}: DateTimeRangeFieldProps) {
  return (
    <FormField
      {...{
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
      }}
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
  );
}
