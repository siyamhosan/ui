"use client";

import { ListFilterIcon } from "lucide-react";
import { type ReactNode, useState, useSyncExternalStore } from "react";

import { ReasonButton } from "@/registry/bases/radix/components/disabled-reason";
import {
  ActiveFilters,
  FilterBar,
} from "@/registry/bases/radix/components/filter-bar";
import {
  activeSummary,
  appliedMessage,
  clearAll,
  countActive,
  applyLabel as defaultApplyLabel,
  isDirty,
  mergeDraft,
  triggerLabel as triggerName,
} from "@/registry/bases/radix/components/responsive-filters-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Badge } from "@/registry/bases/radix/ui/badge";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/bases/radix/ui/sheet";

const QUERIES = { sm: "(max-width: 639px)", md: "(max-width: 767px)" } as const;

function useBelow(breakpoint: keyof typeof QUERIES) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(QUERIES[breakpoint]);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(QUERIES[breakpoint]).matches,
    () => false,
  );
}

export type ResponsiveFiltersContext<T> = {
  draft: T;
  setDraft: (patch: Partial<T>) => void;
  mode: "inline" | "sheet";
};

export type ResponsiveFiltersProps<T extends Record<string, unknown>> = {
  /** The applied filters. */
  value: T;
  onChange: (value: T) => void;
  /** The empty state, used to count active filters and to clear. */
  defaults: T;
  /** Renders the controls once, inline on wide screens or inside the sheet on phones. */
  children: (ctx: ResponsiveFiltersContext<T>) => ReactNode;
  isActive?: (key: keyof T, value: T[keyof T]) => boolean;
  /** Keys that are not counted or cleared, such as a search field kept elsewhere. */
  ignoreKeys?: readonly (keyof T)[];
  /** Names the active-filter chips by key. Chips show only for keys listed here. */
  labels?: Partial<Record<keyof T, string>>;
  /** Number of results the draft would give, shown on the Apply button. */
  resultCount?: number;
  title?: string;
  triggerLabel?: string;
  /** Below this width the controls move into a sheet. Defaults to `md`. */
  breakpoint?: "sm" | "md";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  applyLabel?: (count?: number) => string;
  disabled?: boolean;
  className?: string;
};

export function ResponsiveFilters<T extends Record<string, unknown>>({
  value,
  onChange,
  defaults,
  children,
  isActive,
  ignoreKeys,
  labels,
  resultCount,
  title = "Filters",
  triggerLabel = "Filters",
  breakpoint = "md",
  open: openProp,
  onOpenChange,
  applyLabel = defaultApplyLabel,
  disabled,
  className,
}: ResponsiveFiltersProps<T>) {
  const sheet = useBelow(breakpoint);
  const [openState, setOpenState] = useState(false);
  const [seed, setSeed] = useState<T | null>(null);
  const [message, setMessage] = useState("");
  const open = sheet && (openProp ?? openState);
  const draft = open ? (seed ?? value) : value;

  const setOpen = (next: boolean) => {
    setSeed(next ? value : null);
    setOpenState(next);
    onOpenChange?.(next);
  };

  if (!sheet && openState) setOpenState(false);

  const active = countActive(value, defaults, ignoreKeys, isActive);
  const draftActive = countActive(draft, defaults, ignoreKeys, isActive);
  const dirty = isDirty(draft, value);
  const chips = labels
    ? activeSummary(value, defaults, labels, ignoreKeys, isActive)
    : [];

  const apply = (next: T) => {
    onChange(next);
    setMessage(
      appliedMessage(
        countActive(next, defaults, ignoreKeys, isActive),
        resultCount,
      ),
    );
  };

  const chipRow =
    chips.length > 0 ? (
      <ActiveFilters
        filters={chips}
        onRemove={(key) => apply({ ...value, [key]: defaults[key] })}
        onClearAll={() => apply(clearAll(defaults, value, ignoreKeys))}
      />
    ) : null;

  const status = (
    <div role="status" className="sr-only">
      {message}
    </div>
  );

  if (!sheet) {
    return (
      <div
        data-slot="responsive-filters"
        data-mode="inline"
        className={cn("flex flex-col gap-2", className)}
      >
        <FilterBar>
          {children({
            draft: value,
            setDraft: (patch) => apply(mergeDraft(value, patch)),
            mode: "inline",
          })}
          {active > 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={() => apply(clearAll(defaults, value, ignoreKeys))}
            >
              Clear all
            </Button>
          ) : null}
        </FilterBar>
        {chipRow}
        {status}
      </div>
    );
  }

  return (
    <div
      data-slot="responsive-filters"
      data-mode="sheet"
      className={cn("flex flex-col gap-2", className)}
    >
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            type="button"
            variant={active > 0 ? "secondary" : "outline"}
            disabled={disabled}
            aria-haspopup="dialog"
            aria-label={triggerName(triggerLabel, active)}
            className="w-full justify-center sm:w-fit"
          >
            <ListFilterIcon aria-hidden />
            {triggerLabel}
            {active > 0 ? (
              <Badge variant="default" aria-hidden className="tabular-nums">
                {active}
              </Badge>
            ) : null}
          </Button>
        </SheetTrigger>
        <SheetContent
          side="bottom"
          className="max-h-[85dvh] gap-0 rounded-t-xl"
        >
          <SheetHeader className="flex-row items-center justify-between gap-2 pr-12">
            <div className="grid gap-1">
              <SheetTitle>{title}</SheetTitle>
              <SheetDescription className="sr-only">
                Change the filters, then apply them.
              </SheetDescription>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={draftActive === 0}
              onClick={() => setSeed(clearAll(defaults, draft, ignoreKeys))}
            >
              Clear all
            </Button>
          </SheetHeader>
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4 [&_button]:min-h-11 [&_input]:min-h-11 [&_select]:min-h-11">
            {children({
              draft,
              setDraft: (patch) =>
                setSeed((prev) => mergeDraft(prev ?? value, patch)),
              mode: "sheet",
            })}
          </div>
          <SheetFooter className="border-t border-edge pb-[max(1rem,env(safe-area-inset-bottom))]">
            {resultCount === 0 ? (
              <p className="text-sm text-muted-foreground">
                No results match these filters.
              </p>
            ) : null}
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-11 flex-1"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <ReasonButton
                type="button"
                className="h-11 flex-[2]"
                reason={dirty ? undefined : "No changes."}
                onClick={() => {
                  apply(draft);
                  setOpen(false);
                }}
              >
                {applyLabel(resultCount)}
              </ReasonButton>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      {chipRow}
      {status}
    </div>
  );
}
