"use client";

import { Search, X } from "lucide-react";
import * as React from "react";

import { OptionCombobox } from "@/registry/bases/radix/components/combobox";
import { DisabledReason } from "@/registry/bases/radix/components/disabled-reason";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Badge } from "@/registry/bases/radix/ui/badge";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/registry/bases/radix/ui/input-group";
import { Kbd } from "@/registry/bases/radix/ui/kbd";
import { Label } from "@/registry/bases/radix/ui/label";

type FilterOption = {
  value: string;
  label: string;
  /** Trailing pill in the option list, e.g. a count ("12") or "New". */
  badge?: React.ReactNode;
};

function FilterBar({ className, ...props }: React.ComponentProps<"search">) {
  return (
    <search
      data-slot="filter-bar"
      className={cn("flex flex-wrap items-end gap-2", className)}
      {...props}
    />
  );
}

function FilterField({
  label,
  hideLabel,
  htmlFor,
  children,
  className,
}: {
  label: string;
  hideLabel?: boolean;
  htmlFor?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      data-slot="filter-field"
      className={cn("flex min-w-0 flex-col gap-1", className)}
    >
      <Label
        id={htmlFor ? `${htmlFor}-label` : undefined}
        htmlFor={htmlFor}
        className={cn(
          "text-xs font-medium text-muted-foreground",
          hideLabel && "sr-only",
        )}
      >
        {label}
      </Label>
      {children}
    </div>
  );
}

type FilterSearchProps = {
  value: string;
  onValueChange: (value: string) => void;
  /** Debounce before onValueChange fires while typing. Enter / clear fire immediately. */
  debounceMs?: number;
  placeholder?: string;
  label?: string;
  /** Global key that focuses the field; default "/", or false to disable. */
  focusKey?: string | false;
  className?: string;
};

function FilterSearch({
  value,
  onValueChange,
  debounceMs = 300,
  placeholder = "Search",
  label = "Search",
  focusKey = "/",
  className,
}: FilterSearchProps) {
  const id = React.useId();
  const ref = React.useRef<HTMLInputElement>(null);
  const [draft, setDraft] = React.useState(value);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const emit = React.useRef(onValueChange);
  React.useEffect(() => {
    emit.current = onValueChange;
  });

  // Sync when the parent changes the value (e.g. "Clear all", saved view), but
  // not when it only echoes the text it flushed: the echo can lag behind typing.
  const lastFlushed = React.useRef(value);
  React.useEffect(() => {
    if (value === lastFlushed.current) return;
    lastFlushed.current = value;
    setDraft(value);
  }, [value]);
  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  React.useEffect(() => {
    if (!focusKey) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing =
        t?.isContentEditable ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(t?.tagName ?? "");
      if (e.key === focusKey && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focusKey]);

  const flush = (next: string) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    lastFlushed.current = next;
    // Transition keeps typing responsive while a large client-side list re-filters.
    React.startTransition(() => emit.current(next));
  };

  return (
    <FilterField
      label={label}
      hideLabel
      htmlFor={id}
      className={cn("min-w-48 flex-1 sm:max-w-sm", className)}
    >
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          ref={ref}
          id={id}
          type="search"
          value={draft}
          placeholder={placeholder}
          onChange={(e) => {
            const next = e.target.value;
            setDraft(next);
            if (timer.current) clearTimeout(timer.current);
            timer.current = setTimeout(() => flush(next), debounceMs);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") flush(draft);
            if (e.key === "Escape") {
              if (draft) {
                setDraft("");
                flush("");
              } else e.currentTarget.blur();
            }
          }}
          className="[&::-webkit-search-cancel-button]:hidden"
        />
        <InputGroupAddon align="inline-end">
          {draft ? (
            <InputGroupButton
              size="icon-xs"
              aria-label="Clear search"
              onClick={() => {
                setDraft("");
                flush("");
                ref.current?.focus();
              }}
            >
              <X />
            </InputGroupButton>
          ) : focusKey ? (
            <Kbd aria-hidden="true" className="max-sm:hidden">
              {focusKey}
            </Kbd>
          ) : null}
        </InputGroupAddon>
      </InputGroup>
    </FilterField>
  );
}

type FilterSelectProps = {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly FilterOption[];
  /** Label of the "no filter" option (value ""). */
  allLabel?: string;
  /** Greys the control out; pair it with `disabledReason` so people know why. */
  disabled?: boolean;
  /** Why the filter is unavailable, shown in a tooltip and to screen readers; implies disabled. */
  disabledReason?: string;
  className?: string;
};

function FilterSelect({
  label,
  value,
  onValueChange,
  options,
  allLabel = "All",
  disabled,
  disabledReason,
  className,
}: FilterSelectProps) {
  const id = React.useId();
  return (
    <FilterField label={label} htmlFor={id} className={className}>
      <DisabledReason reason={disabledReason}>
        <OptionCombobox
          id={id}
          labelledBy={`${id}-label`}
          size="sm"
          disabled={disabled || Boolean(disabledReason)}
          options={options}
          value={value ? [value] : []}
          onValueChange={(next) => onValueChange(next[0] ?? "")}
          emptyOptionLabel={allLabel}
          placeholder={allLabel}
          searchPlaceholder={`Find ${label.toLowerCase()}`}
          className="min-w-36"
        />
      </DisabledReason>
    </FilterField>
  );
}

type FilterMultiSelectProps = {
  label: string;
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  options: readonly FilterOption[];
  placeholder?: string;
  /** Trigger text when every option is chosen, e.g. "All regions". */
  allLabel?: string;
  disabled?: boolean;
  /** Why the filter is unavailable, shown in a tooltip and to screen readers; implies disabled. */
  disabledReason?: string;
  className?: string;
};

function FilterMultiSelect({
  label,
  value,
  onValueChange,
  options,
  placeholder = "Any",
  allLabel,
  disabled,
  disabledReason,
  className,
}: FilterMultiSelectProps) {
  const id = React.useId();
  return (
    <FilterField label={label} htmlFor={id} className={className}>
      <DisabledReason reason={disabledReason}>
        <OptionCombobox
          id={id}
          labelledBy={`${id}-label`}
          size="sm"
          disabled={disabled || Boolean(disabledReason)}
          multiple
          clearable
          maxChips={1}
          options={options}
          value={[...value]}
          onValueChange={onValueChange}
          placeholder={placeholder}
          allLabel={allLabel ?? `All ${label.toLowerCase()}`}
          searchPlaceholder={`Find ${label.toLowerCase()}`}
          className="min-w-36"
        />
      </DisabledReason>
    </FilterField>
  );
}

type ActiveFilter = { key: string; label: string; value: string };

type ActiveFiltersProps = {
  filters: readonly ActiveFilter[];
  onRemove: (key: string) => void;
  onClearAll?: () => void;
  /** Shown as "<n> results" and announced politely. */
  resultCount?: number;
  resultLabel?: string;
  /** Extra slot, e.g. a "Save view" button. */
  actions?: React.ReactNode;
  className?: string;
};

function ActiveFilters({
  filters,
  onRemove,
  onClearAll,
  resultCount,
  resultLabel = "results",
  actions,
  className,
}: ActiveFiltersProps) {
  if (filters.length === 0 && resultCount === undefined) return null;
  return (
    <div
      data-slot="active-filters"
      className={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm",
        className,
      )}
    >
      {resultCount !== undefined ? (
        <p aria-live="polite" className="text-muted-foreground tabular-nums">
          {new Intl.NumberFormat().format(resultCount)} {resultLabel}
        </p>
      ) : null}
      <ul className="flex flex-wrap items-center gap-1.5">
        {filters.map((f) => (
          <li key={f.key}>
            <Badge
              variant="secondary"
              className="h-auto max-w-full gap-1 py-0.5 pr-0.5 pl-2 whitespace-normal"
            >
              <span className="shrink-0 text-muted-foreground">{f.label}:</span>
              {/* Never cut off: look-alike values ("Qualifiers Round 1", "… Round 2") must stay apart. */}
              <span className="min-w-0 break-words">{f.value}</span>
              <button
                type="button"
                aria-label={`Remove filter ${f.label}: ${f.value}`}
                onClick={() => onRemove(f.key)}
                className="inline-flex size-4 items-center justify-center rounded-full hover:bg-foreground/10 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <X aria-hidden="true" />
              </button>
            </Badge>
          </li>
        ))}
      </ul>
      {filters.length > 0 && onClearAll ? (
        <Button variant="ghost" size="xs" onClick={onClearAll}>
          Clear all
        </Button>
      ) : null}
      {actions ? <div className="ml-auto">{actions}</div> : null}
    </div>
  );
}

export {
  ActiveFilters,
  FilterBar,
  FilterField,
  FilterMultiSelect,
  FilterSearch,
  FilterSelect,
};
export type { ActiveFilter, FilterOption };
