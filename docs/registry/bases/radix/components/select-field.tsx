"use client";

import type { Option } from "@/registry/bases/radix/components/option-card";

import { OptionCombobox } from "@/registry/bases/radix/components/combobox";
import {
  type FieldChrome,
  FormField,
} from "@/registry/bases/radix/components/form-field";
import { cn } from "@/registry/bases/radix/lib/utils";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/registry/bases/radix/ui/select";

export type { Option as SelectOption } from "@/registry/bases/radix/components/option-card";

type PickerShared = {
  options: readonly Option[];
  placeholder?: string;
  searchPlaceholder?: string;
  size?: "sm" | "default";
  name?: string;
  /** Async mode: receives the query as the user types (debounce in the caller). */
  onSearch?(query: string): void;
  loading?: boolean;
  noResults?: (query: string) => React.ReactNode;
  /** Typed text that matches nothing becomes a "Use this name" row. Needs `searchable`. */
  creatable?: boolean;
  onCreate?(text: string): void;
  /** ghost drops the border until hover, for dense inspector rows. */
  variant?: "outline" | "ghost";
  /** Searchable mode: extra popover classes, e.g. a min width wider than a narrow trigger. */
  contentClassName?: string;
};

export type SelectFieldProps = FieldChrome &
  PickerShared & {
    /** "" means "nothing selected". */
    value: string;
    onChange(value: string): void;
    /** Adds a selectable empty card (e.g. "All"). Without it, "" shows `placeholder`. */
    emptyLabel?: string;
    clearable?: boolean;
    /** Default true: a searchable popover; false renders the compact `ui/select` for short enums. */
    searchable?: boolean;
  };

export function SelectField({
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
  emptyLabel,
  clearable,
  searchable = true,
  ...picker
}: SelectFieldProps) {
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
      {({ id: controlId, ...aria }) =>
        searchable ? (
          <OptionCombobox
            {...picker}
            id={controlId}
            value={value ? [value] : []}
            onValueChange={(next) => onChange(next[0] ?? "")}
            emptyOptionLabel={emptyLabel}
            clearable={clearable}
            disabled={disabled}
            invalid={!!aria["aria-invalid"]}
            required={!!aria["aria-required"]}
            describedBy={aria["aria-describedby"]}
            labelledBy={aria.labelId}
          />
        ) : (
          <CompactSelect
            id={controlId}
            options={picker.options}
            value={value}
            onChange={onChange}
            placeholder={picker.placeholder}
            size={picker.size}
            variant={picker.variant}
            emptyLabel={emptyLabel}
            name={picker.name}
            disabled={disabled}
            invalid={!!aria["aria-invalid"]}
            required={!!aria["aria-required"]}
            describedBy={aria["aria-describedby"]}
          />
        )
      }
    </FormField>
  );
}

const EMPTY_ITEM = "__empty__";

function CompactSelect({
  id,
  options,
  value,
  onChange,
  placeholder = "Select…",
  size = "default",
  variant = "outline",
  emptyLabel,
  name,
  disabled,
  invalid,
  required,
  describedBy,
}: {
  id: string;
  options: readonly Option[];
  value: string;
  onChange(value: string): void;
  placeholder?: string;
  size?: "sm" | "default";
  variant?: "outline" | "ghost";
  emptyLabel?: string;
  name?: string;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  describedBy?: string;
}) {
  const groups = new Map<string, Option[]>();
  for (const o of options) {
    const g = o.group ?? "";
    groups.set(g, [...(groups.get(g) ?? []), o]);
  }
  return (
    <Select
      value={value === "" && emptyLabel !== undefined ? EMPTY_ITEM : value}
      onValueChange={(v) => onChange(v === EMPTY_ITEM ? "" : v)}
      name={name}
      disabled={disabled}
      required={required}
    >
      <SelectTrigger
        id={id}
        size={size}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        data-variant={variant}
        className={cn(
          "w-full",
          variant === "ghost" &&
            "border-transparent bg-transparent shadow-none hover:border-control-border dark:bg-transparent",
        )}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent size={size}>
        {emptyLabel !== undefined ? (
          <SelectItem value={EMPTY_ITEM}>{emptyLabel}</SelectItem>
        ) : null}
        {[...groups].map(([heading, items]) => {
          const rows = items.map((o) => (
            <SelectItem key={o.value} value={o.value} disabled={o.disabled}>
              {o.label}
            </SelectItem>
          ));
          return heading ? (
            <SelectGroup key={heading}>
              <SelectLabel>{heading}</SelectLabel>
              {rows}
            </SelectGroup>
          ) : (
            rows
          );
        })}
      </SelectContent>
    </Select>
  );
}

export type MultiSelectFieldProps = FieldChrome &
  PickerShared & {
    value: string[];
    onChange(value: string[]): void;
    maxChips?: number;
    /** Label when every option is chosen, e.g. "All regions". */
    allLabel?: string;
  };

export function MultiSelectField({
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
  maxChips,
  allLabel,
  ...picker
}: MultiSelectFieldProps) {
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
        <OptionCombobox
          {...picker}
          multiple
          clearable
          maxChips={maxChips}
          allLabel={allLabel}
          id={controlId}
          value={value}
          onValueChange={onChange}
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
