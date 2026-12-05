import type { ReactNode } from "react";

import type {
  ActiveFilter,
  FilterOption,
} from "@/registry/bases/radix/components/filter-bar";

export type BrowseFilterValue = string | readonly string[];

export type BrowseFilterDef = {
  name: string;
  label: string;
  /** Choices for select / multi. Not needed with `render`. */
  options?: readonly FilterOption[];
  /** Custom control for a filter that is not a pick-list; clear it with `onChange("")`. */
  render?: (
    value: BrowseFilterValue,
    onChange: (value: BrowseFilterValue) => void,
  ) => ReactNode;
  /** Chip text for a `render` value (default: the raw value). */
  formatValue?: (value: string) => string;
  /** Greys the control out; give `disabledReason` so people know why. */
  disabled?: boolean;
  /** Why the filter is unavailable, e.g. "Pick an event first". Implies disabled. */
  disabledReason?: string;
  /** "select" = one value ("" = any). "multi" = a list. Default "select". */
  type?: "select" | "multi";
  /** Label of the no-filter option. Default "All". */
  allLabel?: string;
  /** Lives under "More filters". */
  advanced?: boolean;
};

const asList = (v: BrowseFilterValue | undefined): readonly string[] =>
  v === undefined ? [] : typeof v === "string" ? (v ? [v] : []) : v;

const optionLabel = (def: BrowseFilterDef, value: string) =>
  def.options?.find((o) => o.value === value)?.label ??
  def.formatValue?.(value) ??
  value;

export function activeChips(
  defs: readonly BrowseFilterDef[],
  values: Record<string, BrowseFilterValue>,
): ActiveFilter[] {
  return defs.flatMap((def) => {
    const list = asList(values[def.name]);
    if (list.length === 0) return [];
    return [
      {
        key: def.name,
        label: def.label,
        value: list.map((v) => optionLabel(def, v)).join(", "),
      },
    ];
  });
}

export function emptyValue(def: BrowseFilterDef): BrowseFilterValue {
  return def.type === "multi" ? [] : "";
}

export function advancedActiveCount(
  defs: readonly BrowseFilterDef[],
  values: Record<string, BrowseFilterValue>,
): number {
  return defs.filter((d) => d.advanced && asList(values[d.name]).length > 0)
    .length;
}
