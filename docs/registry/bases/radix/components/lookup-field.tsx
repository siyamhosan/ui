"use client";

import { SearchIcon } from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import {
  EntityIdentity,
  type EntityIdentityProps,
} from "@/registry/bases/radix/components/entity-identity";
import {
  bareControl,
  ClearButton,
  InputShell,
} from "@/registry/bases/radix/components/field-shell";
import {
  type FieldChrome,
  FormField,
} from "@/registry/bases/radix/components/form-field";
import {
  createLatestGuard,
  type LookupKind,
  type LookupPhase,
  nextActive,
  normalizeQuery,
  shouldSearch,
  statusMessage,
} from "@/registry/bases/radix/components/lookup-field-logic";
import { mergeDescribedBy } from "@/registry/bases/radix/components/text-field-logic";
import { useDelayedPending } from "@/registry/bases/radix/lib/use-delayed-pending";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/registry/bases/radix/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/bases/radix/ui/select";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";
import { Spinner } from "@/registry/bases/radix/ui/spinner";

export type { LookupKind } from "@/registry/bases/radix/components/lookup-field-logic";
export { normalizers } from "@/registry/bases/radix/components/lookup-field-logic";

export type LookupFieldProps<T> = Omit<FieldChrome, "hint"> & {
  /** The picked entity itself, so the card still shows it when later searches do not return it. */
  value: T | null;
  onValueChange(value: T | null): void;
  /** Gets the matches; the signal aborts when a newer search starts. */
  search(query: string, kind: string, signal: AbortSignal): Promise<T[]>;
  getKey(item: T): string;
  toIdentity(
    item: T,
  ): Pick<EntityIdentityProps, "name" | "secondary" | "imageUrl">;
  /** Replaces the default result row. */
  renderItem?(item: T, ctx: { query: string }): ReactNode;
  /** Extra content on the selected card, such as a balance or role. */
  renderSelected?(item: T): ReactNode;
  /** What to search by. The first is used until `kind` says otherwise. */
  kinds?: LookupKind[];
  kind?: string;
  onKindChange?(kind: string): void;
  /** Drop the selection when the search kind changes. */
  clearOnKindChange?: boolean;
  minChars?: number;
  debounceMs?: number;
  emptyText?(query: string): ReactNode;
  errorText?: ReactNode;
  placeholder?: string;
  readOnly?: boolean;
  clearable?: boolean;
  name?: string;
};

type Search<T> = {
  phase: "idle" | "loading" | "done" | "error";
  items: T[];
  key: string;
};

export function LookupField<T>({
  label,
  hideLabel,
  orientation,
  description,
  help,
  error,
  required,
  optional,
  id,
  disabled,
  className,
  value,
  onValueChange,
  search,
  getKey,
  toIdentity,
  renderItem,
  renderSelected,
  kinds,
  kind: kindProp,
  onKindChange,
  clearOnKindChange,
  minChars = 2,
  debounceMs = 250,
  emptyText,
  errorText = "Could not search.",
  placeholder,
  readOnly,
  clearable,
  name,
}: LookupFieldProps<T>) {
  const [innerKind, setInnerKind] = useState(kinds?.[0]?.value ?? "");
  const kindValue = kindProp ?? innerKind;
  const kind = kinds?.find((k) => k.value === kindValue) ?? kinds?.[0];
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [changing, setChanging] = useState(false);
  const [state, setState] = useState<Search<T>>({
    phase: "idle",
    items: [],
    key: "",
  });
  const [retry, setRetry] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [guard] = useState(createLatestGuard);
  const latest = useRef({ search, kind });
  const inputRef = useRef<HTMLInputElement>(null);
  const changeRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const focusAfter = useRef<"input" | "change" | null>(null);
  const listId = useId();
  const hintId = useId();

  useEffect(() => {
    latest.current = { search, kind };
  });
  useEffect(() => {
    const target = focusAfter.current;
    if (!target) return;
    focusAfter.current = null;
    (target === "input" ? inputRef.current : changeRef.current)?.focus();
  });

  const normalized = normalizeQuery(kind, query);
  const gate = shouldSearch(normalized, minChars, kind);
  const showCard = value !== null && !changing;
  const kindKey = kind?.value ?? "";

  const requestKey = `${retry}\n${kindKey}\n${normalized}`;
  useEffect(() => {
    if (!gate.run) {
      guard.cancel();
      setState((s) =>
        s.phase === "idle" ? s : { phase: "idle", items: [], key: "" },
      );
      return;
    }
    const key = `${retry}\n${kindKey}\n${normalized}`;
    const token = guard.next();
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setState((s) => ({ ...s, phase: "loading" }));
      latest.current
        .search(normalized, kindKey, controller.signal)
        .then((items) => {
          if (!guard.isCurrent(token)) return;
          setState({ phase: "done", items, key });
          setActive(-1);
        })
        .catch(() => {
          if (!guard.isCurrent(token) || controller.signal.aborted) return;
          setState({ phase: "error", items: [], key });
        });
    }, debounceMs);
    return () => {
      clearTimeout(timer);
      controller.abort();
      guard.cancel();
    };
  }, [gate.run, normalized, kindKey, debounceMs, retry, guard]);

  const slow = useDelayedPending(state.phase === "loading", 150, 200);
  const fresh = state.key === requestKey;
  const phase: LookupPhase = picked
    ? "selected"
    : !gate.run
      ? normalized
        ? "hint"
        : "idle"
      : !fresh || state.phase === "loading"
        ? "loading"
        : state.phase === "error"
          ? "error"
          : state.items.length
            ? "results"
            : "empty";
  const items = gate.run ? state.items : [];
  const hint = gate.hint ?? `Type ${minChars} or more characters`;
  const message = statusMessage({
    phase,
    count: items.length,
    query: normalized,
    kindLabel: kinds && kinds.length > 1 ? kind?.label : undefined,
    hint,
    selectedName: value ? toIdentity(value).name : undefined,
  });
  const invalidQuery = !!gate.invalid && normalized.length > 0;

  const choose = (item: T) => {
    setPicked(toIdentity(item).name);
    onValueChange(item);
    setQuery("");
    setOpen(false);
    setChanging(false);
    setActive(-1);
    focusAfter.current = "change";
  };

  const changeKind = (next: string) => {
    setInnerKind(next);
    onKindChange?.(next);
    setQuery("");
    setPicked(null);
    if (clearOnKindChange) onValueChange(null);
    inputRef.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      setActive((i) => nextActive(i, items.length, e.key as "ArrowDown"));
    } else if (e.key === "Enter") {
      if (open) e.preventDefault();
      const item = items[active];
      if (open && item !== undefined) choose(item);
    } else if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        setOpen(false);
      } else if (query) {
        e.preventDefault();
        setQuery("");
      } else if (changing) {
        setChanging(false);
        focusAfter.current = "change";
      }
    }
  };

  const optionId = (i: number) => `${listId}-${i}`;
  const showList = open && !disabled;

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
        id,
        disabled,
        className,
      }}
    >
      {({ id: controlId, labelId, ...aria }) =>
        showCard && value !== null ? (
          <div
            data-slot="lookup-field"
            role="group"
            aria-labelledby={labelId}
            aria-describedby={aria["aria-describedby"]}
            className="grid gap-2 rounded-md border border-edge bg-surface p-2"
          >
            <EntityIdentity
              {...toIdentity(value)}
              trailing={
                readOnly || disabled ? null : (
                  <div className="flex gap-1">
                    <Button
                      ref={changeRef}
                      id={controlId}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setChanging(true);
                        setPicked(null);
                        focusAfter.current = "input";
                      }}
                    >
                      Change
                    </Button>
                    {clearable ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          onValueChange(null);
                          setPicked(null);
                          focusAfter.current = "input";
                        }}
                      >
                        Clear
                      </Button>
                    ) : null}
                  </div>
                )
              }
            />
            {renderSelected ? renderSelected(value) : null}
            {name ? (
              <input type="hidden" name={name} value={getKey(value)} />
            ) : null}
            <div role="status" aria-live="polite" className="sr-only">
              {phase === "selected" ? message : ""}
            </div>
          </div>
        ) : value === null && readOnly ? (
          <p className="text-sm text-muted-foreground">Nothing selected</p>
        ) : (
          <div
            ref={rootRef}
            data-slot="lookup-field"
            className="flex min-w-0 flex-col gap-2 sm:flex-row"
          >
            {kinds && kinds.length > 1 ? (
              <Select
                value={kindValue}
                disabled={disabled}
                onValueChange={changeKind}
              >
                <SelectTrigger
                  aria-label="Search by"
                  className="w-full sm:w-36"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {kinds.map((k) => (
                    <SelectItem key={k.value} value={k.value}>
                      {k.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : null}
            <Popover open={showList} onOpenChange={setOpen}>
              <PopoverAnchor asChild>
                <div className="min-w-0 flex-1">
                  <InputShell
                    leading={<SearchIcon aria-hidden="true" />}
                    invalid={!!aria["aria-invalid"] || invalidQuery}
                    disabled={disabled}
                    loading={slow}
                    trailing={
                      slow ? (
                        <Spinner className="size-3.5" />
                      ) : query ? (
                        <ClearButton
                          onClick={() => {
                            setQuery("");
                            inputRef.current?.focus();
                          }}
                        />
                      ) : null
                    }
                  >
                    <input
                      ref={inputRef}
                      id={controlId}
                      role="combobox"
                      type="text"
                      autoComplete="off"
                      enterKeyHint="search"
                      aria-expanded={showList}
                      aria-controls={listId}
                      aria-autocomplete="list"
                      aria-activedescendant={
                        showList && active >= 0 ? optionId(active) : undefined
                      }
                      aria-invalid={
                        aria["aria-invalid"] ?? (invalidQuery || undefined)
                      }
                      aria-required={aria["aria-required"]}
                      aria-errormessage={aria["aria-errormessage"]}
                      aria-describedby={mergeDescribedBy(
                        aria["aria-describedby"],
                        invalidQuery ? hintId : undefined,
                      )}
                      disabled={disabled}
                      placeholder={placeholder ?? kind?.placeholder ?? "Search"}
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        setPicked(null);
                        setOpen(true);
                        setActive(-1);
                      }}
                      onFocus={() => setOpen(true)}
                      onKeyDown={onKeyDown}
                      className={bareControl}
                    />
                  </InputShell>
                  {invalidQuery ? (
                    <p id={hintId} className="mt-1.5 text-xs text-destructive">
                      {gate.hint}
                    </p>
                  ) : null}
                </div>
              </PopoverAnchor>
              <PopoverContent
                align="start"
                className="w-(--radix-popover-trigger-width) max-w-[calc(100vw-2rem)] p-1"
                onOpenAutoFocus={(e) => e.preventDefault()}
                onEscapeKeyDown={(e) => e.preventDefault()}
                onCloseAutoFocus={(e) => e.preventDefault()}
                onInteractOutside={(e) => {
                  if (rootRef.current?.contains(e.target as Node))
                    e.preventDefault();
                }}
              >
                <ul
                  id={listId}
                  role="listbox"
                  aria-label={typeof label === "string" ? label : "Results"}
                  className="max-h-[50vh] overflow-y-auto"
                >
                  {items.map((item, i) => (
                    <li
                      key={getKey(item)}
                      id={optionId(i)}
                      role="option"
                      aria-selected={i === active}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseMove={() => setActive(i)}
                      onClick={() => choose(item)}
                      className={cn(
                        "flex min-h-11 cursor-pointer items-center rounded-sm px-2 py-1.5 sm:min-h-9",
                        i === active && "bg-accent",
                      )}
                    >
                      {renderItem ? (
                        renderItem(item, { query: normalized })
                      ) : (
                        <EntityIdentity {...toIdentity(item)} size="sm" />
                      )}
                    </li>
                  ))}
                </ul>
                {slow && !items.length ? (
                  <div aria-hidden="true" className="grid gap-2 p-2">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                ) : null}
                <div className="flex items-center justify-between gap-2 px-2 py-1.5 text-xs text-muted-foreground">
                  <span>
                    {phase === "empty"
                      ? (emptyText?.(normalized) ?? message)
                      : phase === "error"
                        ? errorText
                        : phase === "results"
                          ? message
                          : phase === "loading"
                            ? "Searching"
                            : hint}
                  </span>
                  {phase === "error" ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setRetry((n) => n + 1)}
                    >
                      Retry
                    </Button>
                  ) : null}
                </div>
              </PopoverContent>
            </Popover>
            <div role="status" aria-live="polite" className="sr-only">
              {open && phase !== "idle" ? message : ""}
            </div>
          </div>
        )
      }
    </FormField>
  );
}
