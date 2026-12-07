"use client";

import { Command as CommandPrimitive } from "cmdk";
import {
  ChevronsUpDownIcon,
  Loader2Icon,
  PlusIcon,
  SearchIcon,
  SearchXIcon,
  XIcon,
} from "lucide-react";
import { type ReactNode, useId, useMemo, useState } from "react";

import {
  addCreated,
  creatableText,
  isAllSelected,
  summarizeSelection,
  toggleAll,
} from "@/registry/bases/radix/components/combobox-logic";
import { Hint } from "@/registry/bases/radix/components/hint";
import {
  type Option,
  OptionCardBody,
  OptionLead,
} from "@/registry/bases/radix/components/option-card";
import { cn } from "@/registry/bases/radix/lib/utils";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/registry/bases/radix/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/bases/radix/ui/popover";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

const NONE = "__none__";

export type OptionComboboxProps = {
  id?: string;
  name?: string;
  options: readonly Option[];
  /** Always an array internally; single mode uses 0 or 1 entries. */
  value: string[];
  onValueChange(value: string[]): void;
  multiple?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  /** Adds a first, selectable "none" card (e.g. "All regions"). Single mode only. */
  emptyOptionLabel?: string;
  clearable?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  size?: "sm" | "default";
  /** Async mode: called with the (debounce it yourself) query; client filtering is turned off. */
  onSearch?(query: string): void;
  loading?: boolean;
  /** Max chips shown in the trigger before "+N". */
  maxChips?: number;
  /** Multi mode: trigger text and "select all" card label when every option is chosen, e.g. "All regions". */
  allLabel?: string;
  /** Custom empty-state copy. */
  noResults?: (query: string) => ReactNode;
  describedBy?: string;
  /** Id of the visible label; the trigger is named by it plus its own value. */
  labelledBy?: string;
  required?: boolean;
  /** Fires when the popover opens or closes (lazy loading, analytics). */
  onOpenChange?(open: boolean): void;
  /** Offers a "Use this name" row for typed text that matches no option; `onCreate` persists it. */
  creatable?: boolean;
  onCreate?(text: string): void;
  /** ghost drops the border until hover, for dense inspector rows. */
  variant?: "outline" | "ghost";
  className?: string;
  /** Extra classes for the popover, e.g. a wider `min-w-*` than a narrow trigger. */
  contentClassName?: string;
};

function SkeletonCards() {
  return (
    <div data-slot="combobox-loading" className="grid gap-1 p-1.5">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3 rounded-lg p-2">
          <Skeleton className="size-9 rounded-md" />
          <div className="grid flex-1 gap-1.5">
            <Skeleton className="h-3 w-2/5" />
            <Skeleton className="h-2.5 w-3/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function OptionCombobox({
  id,
  name,
  options,
  value,
  onValueChange,
  multiple,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyOptionLabel,
  clearable,
  disabled,
  invalid,
  size = "default",
  onSearch,
  loading,
  maxChips = 3,
  allLabel = "All",
  noResults,
  describedBy,
  labelledBy,
  onOpenChange,
  creatable,
  onCreate,
  variant = "outline",
  className,
  contentClassName,
}: OptionComboboxProps) {
  const listId = useId();
  const ownId = useId();
  const triggerId = id ?? ownId;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const byValue = useMemo(
    () => new Map(options.map((o) => [o.value, o])),
    [options],
  );
  const selected = value
    // A value that is not (or not yet) in `options` still shows as itself.
    .map((v): Option => byValue.get(v) ?? { value: v, label: v });
  const createText = creatable ? creatableText(options, query, value) : null;

  const summary = useMemo(
    () => summarizeSelection(options, value, maxChips),
    [options, value, maxChips],
  );
  const allChosen = isAllSelected(options, value);
  const groups = useMemo(() => {
    const order: string[] = [];
    const map = new Map<string, Option[]>();
    for (const o of options) {
      const g = o.group ?? "";
      if (!map.has(g)) {
        map.set(g, []);
        order.push(g);
      }
      map.get(g)?.push(o);
    }
    return order.map((g) => ({ heading: g, items: map.get(g) ?? [] }));
  }, [options]);

  const setSearch = (q: string) => {
    setQuery(q);
    onSearch?.(q);
  };
  const pick = (v: string) => {
    if (multiple) {
      onValueChange(
        value.includes(v) ? value.filter((x) => x !== v) : [...value, v],
      );
    } else {
      onValueChange(v === NONE ? [] : [v]);
      setOpen(false);
    }
  };
  const create = (text: string) => {
    onCreate?.(text);
    onValueChange(addCreated(value, text, !!multiple));
    if (multiple) setSearch("");
    else setOpen(false);
  };
  const remove = (v: string) => onValueChange(value.filter((x) => x !== v));
  const hasValue = value.length > 0;
  const showClear = clearable && hasValue && !disabled;
  const compact = size === "sm";

  const itemClass =
    "group/opt relative flex cursor-pointer items-center gap-3 rounded-lg border border-transparent p-2 transition-colors data-[selected=true]:border-edge data-[selected=true]:bg-accent/60 data-[checked=true]:bg-accent/40 data-[disabled=true]:cursor-not-allowed [&_svg:not([class*='size-'])]:size-4";

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        onOpenChange?.(next);
        if (!next) setSearch("");
      }}
    >
      <div
        data-slot="combobox"
        data-state={open ? "open" : "closed"}
        data-invalid={invalid || undefined}
        className={cn("relative w-full", className)}
      >
        <PopoverTrigger asChild>
          <button
            type="button"
            id={triggerId}
            aria-labelledby={
              labelledBy ? `${labelledBy} ${triggerId}` : undefined
            }
            aria-expanded={open}
            aria-haspopup="dialog"
            aria-controls={open ? `${listId}-panel` : undefined}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            disabled={disabled}
            data-slot="combobox-trigger"
            data-placeholder={!hasValue || undefined}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" && !open) {
                e.preventDefault();
                setOpen(true);
                onOpenChange?.(true);
              }
            }}
            className={cn(
              "flex w-full min-w-0 items-center gap-2 rounded-md border border-control-border bg-surface px-2.5 text-left text-sm shadow-[var(--depth-field)] transition-[color,box-shadow,border-color] outline-none dark:bg-surface-sunken",
              "hover:border-ring/50 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=open]:border-ring data-[state=open]:ring-[3px] data-[state=open]:ring-ring/50",
              "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
              "disabled:pointer-events-none disabled:opacity-50",
              variant === "ghost" &&
                "border-transparent bg-transparent shadow-none dark:bg-transparent",
              compact ? "min-h-8 py-0.5" : "min-h-9 py-1",
              showClear ? "pr-14" : "pr-8",
              multiple && "flex-wrap gap-1",
            )}
          >
            {multiple ? (
              summary.kind === "all" ? (
                <span
                  data-slot="combobox-all"
                  className="inline-flex items-center gap-1.5 rounded-md border border-edge bg-muted/60 px-1.5 py-0.5 text-xs font-medium"
                >
                  {allLabel}
                  <span className="text-muted-foreground tabular-nums">
                    {summary.count}
                  </span>
                </span>
              ) : summary.kind === "chips" ? (
                <>
                  {summary.chips.map((c) => (
                    <span
                      key={c.value}
                      data-slot="combobox-chip"
                      className="inline-flex max-w-40 animate-in items-center gap-1.5 rounded-md border border-edge bg-muted/60 py-0.5 pr-0.5 pl-1.5 text-xs font-medium duration-150 fade-in-0 zoom-in-95"
                    >
                      {c.option &&
                      (c.option.icon || c.option.image || c.option.avatar) ? (
                        <OptionLead option={c.option} size="sm" />
                      ) : null}
                      <span className="truncate">{c.label}</span>
                      <span
                        role="button"
                        tabIndex={-1}
                        aria-label={`Remove ${c.label}`}
                        onPointerDown={(e) => e.stopPropagation()}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.stopPropagation();
                            e.preventDefault();
                            remove(c.value);
                          }
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          remove(c.value);
                        }}
                        className="grid size-4 place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
                      >
                        <XIcon className="size-3" />
                      </span>
                    </span>
                  ))}
                  {summary.overflow > 0 ? (
                    <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
                      +{summary.overflow}
                    </span>
                  ) : null}
                </>
              ) : (
                <span className="text-muted-foreground">{placeholder}</span>
              )
            ) : selected[0]?.context ? (
              // Two lines: what it belongs to, small, above its own name. The
              // description (a status) is left out so it never eats the name.
              <>
                <OptionLead option={selected[0]} size="sm" />
                <Hint
                  content={selected[0].fullName ?? selected[0].label}
                  side="right"
                >
                  <span className="grid min-w-0 leading-tight">
                    <span
                      data-slot="combobox-context"
                      className="truncate text-[0.6875rem] text-muted-foreground"
                    >
                      {selected[0].context}
                    </span>
                    <span className="truncate">{selected[0].label}</span>
                  </span>
                </Hint>
              </>
            ) : selected[0] ? (
              <>
                <OptionLead option={selected[0]} size="sm" />
                {/* The name keeps the room it needs (all but the avatar's); the description gives way. */}
                <span className="max-w-[calc(100%-1.75rem)] shrink-0 truncate">
                  {selected[0].label}
                </span>
                {selected[0].description ? (
                  <span className="hidden min-w-0 truncate text-xs text-muted-foreground sm:inline">
                    {selected[0].description}
                  </span>
                ) : null}
              </>
            ) : (
              <span className="truncate text-muted-foreground">
                {placeholder}
              </span>
            )}
          </button>
        </PopoverTrigger>
        <ChevronsUpDownIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        />
        {showClear ? (
          <button
            type="button"
            aria-label="Clear selection"
            onClick={() => onValueChange([])}
            className="absolute top-1/2 right-7 grid size-5 -translate-y-1/2 place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <XIcon className="size-3.5" />
          </button>
        ) : null}
        {name ? (
          <input type="hidden" name={name} value={value.join(",")} />
        ) : null}
      </div>
      <PopoverContent
        align="start"
        sideOffset={6}
        data-slot="combobox-content"
        id={`${listId}-panel`}
        aria-label={searchPlaceholder}
        collisionPadding={8}
        className={cn(
          "flex max-h-(--radix-popover-content-available-height) w-(--radix-popover-trigger-width) min-w-72 flex-col overflow-hidden rounded-xl p-0 shadow-[var(--depth-lg)]",
          contentClassName,
        )}
      >
        <Command
          shouldFilter={!onSearch}
          loop
          className="min-h-0 flex-1 rounded-none bg-transparent"
        >
          <div
            data-slot="command-input-wrapper"
            className="flex h-10 items-center gap-2 border-b border-edge px-3"
          >
            {loading ? (
              <Loader2Icon className="size-4 shrink-0 animate-spin text-muted-foreground" />
            ) : (
              <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
            )}
            <CommandPrimitive.Input
              data-slot="command-input"
              autoFocus
              value={query}
              placeholder={searchPlaceholder}
              onValueChange={setSearch}
              onKeyDown={(e) => {
                if (
                  multiple &&
                  e.key === "Backspace" &&
                  query === "" &&
                  value.length
                ) {
                  remove(value[value.length - 1] as string);
                }
              }}
              className="h-full w-full bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm"
            />
          </div>
          <CommandList
            className="max-h-80 min-h-0 flex-1 overscroll-contain p-1.5"
            onWheel={(event) => event.stopPropagation()}
          >
            {loading && options.length === 0 ? <SkeletonCards /> : null}
            {!loading ? (
              <CommandEmpty>
                <div
                  data-slot="combobox-empty"
                  className="grid justify-items-center gap-1.5 px-4 py-6 text-center"
                >
                  <span className="grid size-9 place-items-center rounded-full border border-edge bg-muted/50 text-muted-foreground">
                    <SearchXIcon className="size-4" />
                  </span>
                  <p className="text-sm font-medium">
                    {noResults ? (
                      noResults(query)
                    ) : query ? (
                      <>No matches for “{query}”</>
                    ) : (
                      "Nothing to choose from"
                    )}
                  </p>
                  {query ? (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
                    >
                      Clear search
                    </button>
                  ) : null}
                </div>
              </CommandEmpty>
            ) : null}
            {!multiple && emptyOptionLabel !== undefined && !query ? (
              <CommandGroup className="p-0">
                <CommandItem
                  value={NONE}
                  onSelect={() => pick(NONE)}
                  data-checked={!hasValue || undefined}
                  className={itemClass}
                >
                  <OptionCardBody
                    option={{ value: "", label: emptyOptionLabel }}
                    checked={!hasValue}
                  />
                </CommandItem>
              </CommandGroup>
            ) : null}
            {multiple && !onSearch && !query && options.length > 1 ? (
              <CommandGroup className="p-0">
                <CommandItem
                  value="__all__"
                  keywords={["all", "select all"]}
                  onSelect={() => onValueChange(toggleAll(options, value))}
                  data-checked={allChosen}
                  className={itemClass}
                >
                  <OptionCardBody
                    option={{
                      value: "__all__",
                      label: allLabel,
                    }}
                    checked={allChosen}
                    multiple
                  />
                </CommandItem>
              </CommandGroup>
            ) : null}
            {createText ? (
              <CommandGroup className="p-0">
                <CommandItem
                  value="__create__"
                  forceMount
                  onSelect={() => create(createText)}
                  data-slot="combobox-create"
                  className={itemClass}
                >
                  <PlusIcon aria-hidden />
                  <span className="min-w-0 truncate text-sm">
                    Use “{createText}”
                  </span>
                </CommandItem>
              </CommandGroup>
            ) : null}
            {groups.map(({ heading, items }) => (
              <CommandGroup
                key={heading || "__ungrouped"}
                heading={heading || undefined}
                className="p-0 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pt-2.5 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-[0.6875rem] [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:uppercase"
              >
                {items.map((o) => {
                  const checked = value.includes(o.value);
                  return (
                    <CommandItem
                      key={o.value}
                      value={o.value}
                      keywords={[
                        o.label,
                        o.fullName ?? "",
                        o.context ?? "",
                        typeof o.description === "string" ? o.description : "",
                        ...(o.keywords ?? []),
                      ]}
                      // A shortened label is still announced by its whole name.
                      aria-label={o.fullName}
                      disabled={o.disabled}
                      onSelect={() => pick(o.value)}
                      data-checked={checked}
                      className={itemClass}
                    >
                      <OptionCardBody
                        option={o}
                        checked={checked}
                        multiple={multiple}
                      />
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            ))}
          </CommandList>
          <div
            data-slot="combobox-footer"
            className="flex items-center justify-between gap-3 border-t border-edge bg-muted/30 px-3 py-1.5 text-[0.6875rem] text-muted-foreground"
          >
            <span className="flex items-center gap-2">
              <kbd className="font-sans">↑↓</kbd> navigate
              <kbd className="font-sans">↵</kbd>{" "}
              {multiple ? "toggle" : "select"}
              <kbd className="font-sans">esc</kbd> close
            </span>
            {multiple ? (
              <span className="flex items-center gap-2 tabular-nums">
                {value.length} selected
                {value.length ? (
                  <button
                    type="button"
                    onClick={() => onValueChange([])}
                    className="underline underline-offset-2 hover:text-foreground"
                  >
                    Clear
                  </button>
                ) : null}
              </span>
            ) : null}
          </div>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
