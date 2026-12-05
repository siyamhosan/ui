"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  CheckIcon,
  ChevronsUpDownIcon,
  Loader2Icon,
  XIcon,
} from "lucide-react";
import { useEffect, useId, useState } from "react";

import { cn } from "@/registry/bases/radix/lib/utils";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/registry/bases/radix/ui/command";
import { Input } from "@/registry/bases/radix/ui/input";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/registry/bases/radix/ui/popover";

export type SearchableItem = { id: string; label: string };
export type SearchSource<T extends SearchableItem> = {
  search: (query: string) => Promise<readonly T[]> | readonly T[];
  bootstrap?: () => Promise<readonly T[]> | readonly T[];
};

export function AsyncCombobox<T extends SearchableItem>(props: {
  /** Accessible name of the input, also used to name the clear button. */
  label: string;
  id?: string;
  placeholder?: string;
  searchSource: SearchSource<T>;
  value: T | null;
  onChange: (item: T | null) => void;
  onChangeQuery?: (query: string) => void;
  debounceMs?: number;
  hasClear?: boolean;
  /** Whether focusing the input opens the list before anything is typed, true by default. */
  hasEntriesOnFocus?: boolean;
  emptySearchResultsText?: string;
  invalid?: boolean;
}) {
  const autoId = useId();
  const id = props.id ?? autoId;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const listId = `${id}-listbox`;

  // Debounce typing; the empty query (bootstrap) runs immediately.
  useEffect(() => {
    if (query === "") {
      setDebounced("");
      return;
    }
    const handle = setTimeout(
      () => setDebounced(query),
      props.debounceMs ?? 200,
    );
    return () => clearTimeout(handle);
  }, [query, props.debounceMs]);

  const { searchSource } = props;
  const { data: items = [], isFetching } = useQuery({
    queryKey: ["async-combobox", id, debounced],
    enabled: open,
    placeholderData: keepPreviousData,
    staleTime: 0,
    gcTime: 30_000,
    retry: false,
    queryFn: async (): Promise<readonly T[]> => {
      try {
        return await (debounced === "" && searchSource.bootstrap
          ? searchSource.bootstrap()
          : searchSource.search(debounced));
      } catch {
        return [];
      }
    },
  });
  const busy = open && (isFetching || debounced !== query);

  const text = open ? query : (props.value?.label ?? "");
  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverAnchor asChild>
          <div className="relative">
            <Input
              id={id}
              role="combobox"
              aria-label={props.label}
              aria-expanded={open}
              aria-controls={open ? listId : undefined}
              aria-autocomplete="list"
              autoComplete="off"
              placeholder={props.placeholder}
              value={text}
              aria-invalid={props.invalid ? true : undefined}
              className={props.hasClear && props.value ? "pr-8" : undefined}
              onFocus={() => {
                setQuery(props.value?.label ?? "");
                if (props.hasEntriesOnFocus ?? true) setOpen(true);
              }}
              onChange={(event) => {
                setQuery(event.target.value);
                props.onChangeQuery?.(event.target.value);
                setOpen(true);
              }}
            />
            {props.hasClear && props.value ? (
              <button
                type="button"
                aria-label={`Clear ${props.label}`}
                className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                onClick={() => {
                  props.onChange(null);
                  setQuery("");
                  props.onChangeQuery?.("");
                }}
              >
                <XIcon className="size-4" />
              </button>
            ) : (
              <ChevronsUpDownIcon
                aria-hidden
                className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2 text-muted-foreground"
              />
            )}
          </div>
        </PopoverAnchor>
        <PopoverContent
          className="w-(--radix-popover-trigger-width) p-0"
          align="start"
          onOpenAutoFocus={(event) => event.preventDefault()}
        >
          <Command shouldFilter={false}>
            <CommandList id={listId} aria-busy={busy || undefined}>
              {busy && items.length === 0 ? (
                <output
                  data-slot="combobox-loading"
                  className="flex items-center gap-2 px-3 py-3 text-sm text-muted-foreground"
                >
                  <Loader2Icon className="size-4 animate-spin motion-reduce:animate-none" />
                  Searching…
                </output>
              ) : null}
              {busy ? null : (
                <CommandEmpty>
                  {props.emptySearchResultsText ?? "No matches."}
                </CommandEmpty>
              )}
              <CommandGroup>
                {items.map((item) => (
                  <CommandItem
                    key={item.id}
                    value={item.id}
                    onSelect={() => {
                      props.onChange(item);
                      setQuery(item.label);
                      setOpen(false);
                    }}
                  >
                    <CheckIcon
                      className={cn(
                        "size-4",
                        props.value?.id === item.id
                          ? "opacity-100"
                          : "opacity-0",
                      )}
                    />
                    {item.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </>
  );
}
