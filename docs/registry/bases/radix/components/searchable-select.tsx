"use client";

import type { SelectFieldProps } from "@/registry/bases/radix/components/select-field";

import { SelectField } from "@/registry/bases/radix/components/select-field";

export function SearchableSelect({
  value,
  onChange,
  noneLabel = "None",
  ...rest
}: Omit<SelectFieldProps, "value" | "onChange" | "emptyLabel"> & {
  value: string | null;
  onChange(value: string | null): void;
  /** Label of the explicit "no selection" card, e.g. "Any team". */
  noneLabel?: string;
}) {
  return (
    <SelectField
      {...rest}
      value={value ?? ""}
      onChange={(v) => onChange(v === "" ? null : v)}
      emptyLabel={noneLabel}
    />
  );
}
