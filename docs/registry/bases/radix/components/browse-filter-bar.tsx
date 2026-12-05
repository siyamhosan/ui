"use client";

import { SlidersHorizontalIcon } from "lucide-react";
import { Fragment, useId, useState } from "react";

import {
  activeChips,
  advancedActiveCount,
  type BrowseFilterDef,
  type BrowseFilterValue,
  emptyValue,
} from "@/registry/bases/radix/components/browse-filter-logic";
import { Collapse } from "@/registry/bases/radix/components/collapse";
import {
  ActiveFilters,
  FilterBar,
  FilterMultiSelect,
  FilterSearch,
  FilterSelect,
} from "@/registry/bases/radix/components/filter-bar";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type {
  BrowseFilterDef,
  BrowseFilterValue,
} from "@/registry/bases/radix/components/browse-filter-logic";

export function BrowseFilterBar({
  filters,
  values,
  onChange,
  onClearAll,
  searchName = "q",
  searchLabel = "Search",
  searchPlaceholder,
  resultCount,
  resultLabel,
  actions,
  className,
}: {
  filters: readonly BrowseFilterDef[];
  values: Record<string, BrowseFilterValue>;
  onChange(name: string, value: BrowseFilterValue): void;
  /** Clears every filter and the search. Omit to hide "Clear all". */
  onClearAll?: () => void;
  searchName?: string;
  searchLabel?: string;
  searchPlaceholder?: string;
  /** Live "N results" next to the chips. */
  resultCount?: number;
  resultLabel?: string;
  /** Right side of the toolbar, e.g. a primary "Add" button. */
  actions?: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const advancedId = useId();
  const primary = filters.filter((f) => !f.advanced);
  const advanced = filters.filter((f) => f.advanced);
  const search =
    typeof values[searchName] === "string" ? values[searchName] : "";
  const chips = activeChips(filters, values);
  const hiddenActive = advancedActiveCount(filters, values);
  const byName = new Map(filters.map((f) => [f.name, f]));

  const control = (def: BrowseFilterDef) => {
    const raw = values[def.name];
    if (def.render) {
      return (
        <Fragment key={def.name}>
          {def.render(raw ?? "", (v) => onChange(def.name, v))}
        </Fragment>
      );
    }
    const options = def.options ?? [];
    const disabled = {
      disabled: def.disabled,
      disabledReason: def.disabledReason,
    };
    return def.type === "multi" ? (
      <FilterMultiSelect
        key={def.name}
        label={def.label}
        options={options}
        {...disabled}
        value={typeof raw === "string" ? (raw ? [raw] : []) : (raw ?? [])}
        onValueChange={(v) => onChange(def.name, v)}
      />
    ) : (
      <FilterSelect
        key={def.name}
        label={def.label}
        options={options}
        {...disabled}
        allLabel={def.allLabel}
        value={typeof raw === "string" ? raw : ""}
        onValueChange={(v) => onChange(def.name, v)}
      />
    );
  };

  return (
    <div
      data-slot="browse-filter-bar"
      className={cn("flex min-w-0 flex-col gap-2", className)}
    >
      <FilterBar>
        {/* The count lives in the search row, so it takes no row of its own. */}
        {resultCount !== undefined ? (
          <output
            aria-live="polite"
            className="flex h-9 items-center text-sm whitespace-nowrap text-muted-foreground tabular-nums"
          >
            {new Intl.NumberFormat().format(resultCount)} {resultLabel}
          </output>
        ) : null}
        <FilterSearch
          value={search}
          onValueChange={(v) => onChange(searchName, v)}
          label={searchLabel}
          placeholder={searchPlaceholder ?? searchLabel}
        />
        {primary.map(control)}
        {advanced.length > 0 ? (
          <Button
            variant="outline"
            size="sm"
            aria-expanded={open}
            aria-controls={advancedId}
            onClick={() => setOpen((o) => !o)}
          >
            <SlidersHorizontalIcon aria-hidden />
            More filters
            {hiddenActive > 0 ? (
              <span className="rounded-full bg-primary px-1.5 text-[0.6875rem] text-primary-foreground tabular-nums">
                {hiddenActive}
              </span>
            ) : null}
          </Button>
        ) : null}
        {actions ? <div className="ml-auto flex gap-2">{actions}</div> : null}
      </FilterBar>
      {advanced.length > 0 ? (
        <Collapse open={open} id={advancedId}>
          <FilterBar className="pt-1 pb-1">{advanced.map(control)}</FilterBar>
        </Collapse>
      ) : null}
      <ActiveFilters
        filters={chips}
        onRemove={(key) => {
          const def = byName.get(key);
          if (def) onChange(key, emptyValue(def));
        }}
        onClearAll={onClearAll}
      />
    </div>
  );
}
