"use client";

import { useEffect, useRef, useState } from "react";

import type { Option } from "@/registry/bases/radix/components/option-card";

import { OptionCombobox } from "@/registry/bases/radix/components/combobox";
import { mergeOptions } from "@/registry/bases/radix/components/entity-picker-logic";
import {
  type FieldChrome,
  FormField,
} from "@/registry/bases/radix/components/form-field";
import { Button } from "@/registry/bases/radix/ui/button";

export type EntityPickerProps = FieldChrome & {
  /** Selected ids. Single mode holds 0 or 1. */
  value: string[];
  onValueChange(value: string[]): void;
  /** Server search. Honour `signal`. An unstable function is fine: the latest one is used. */
  search(query: string, signal: AbortSignal): Promise<Option[]>;
  multiple?: boolean;
  /** Already-selected entities, so their labels show before the first search returns. */
  initialOptions?: readonly Option[];
  placeholder?: string;
  searchPlaceholder?: string;
  /** Copy for an empty result set, e.g. "No players match". */
  emptyText?: (query: string) => string;
  /** Shown (and linked to Retry) when a search fails. */
  failedText?: string;
  retryLabel?: string;
  /** Wait for the first open before searching (long forms with many pickers). */
  searchOnOpen?: boolean;
  /** Label for a selected value set from outside, before any search returns it. */
  labelFor?(value: string): string | undefined;
};

const DEBOUNCE_MS = 250;

export function EntityPicker({
  value,
  onValueChange,
  search,
  multiple,
  initialOptions,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyText,
  failedText = "Couldn't load results.",
  retryLabel = "Retry search",
  searchOnOpen,
  labelFor,
  error,
  ...chrome
}: EntityPickerProps) {
  const [known] = useState(
    () => new Map((initialOptions ?? []).map((o) => [o.value, o])),
  );
  const searchRef = useRef(search);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Option[]>([...(initialOptions ?? [])]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [refetchKey, setRefetchKey] = useState(0);
  const [opened, setOpened] = useState(!searchOnOpen);

  useEffect(() => {
    searchRef.current = search;
  });

  useEffect(() => {
    if (!opened) return;
    const ctrl = new AbortController();
    setLoading(true);
    setFailed(false);
    const timer = setTimeout(
      async () => {
        try {
          const found = await searchRef.current(query, ctrl.signal);
          if (ctrl.signal.aborted) return;
          for (const o of found) known.set(o.value, o);
          setResults(found);
        } catch {
          if (!ctrl.signal.aborted) setFailed(true);
        } finally {
          if (!ctrl.signal.aborted) setLoading(false);
        }
      },
      query ? DEBOUNCE_MS : 0,
    );
    return () => {
      ctrl.abort();
      clearTimeout(timer);
    };
  }, [query, refetchKey, known, opened]);

  const options = mergeOptions(results, known, value, labelFor);
  const message = error ?? (failed ? failedText : null);

  return (
    <div data-slot="entity-picker" className="grid min-w-0 gap-1.5">
      <FormField {...chrome} error={message}>
        {(control) => (
          <OptionCombobox
            id={control.id}
            describedBy={control["aria-describedby"]}
            invalid={!!control["aria-invalid"]}
            disabled={control.disabled}
            options={options}
            value={value}
            onValueChange={onValueChange}
            multiple={multiple}
            clearable={!multiple}
            placeholder={placeholder}
            searchPlaceholder={searchPlaceholder}
            onSearch={setQuery}
            onOpenChange={(open) => {
              if (open) setOpened(true);
            }}
            loading={loading}
            noResults={(q) =>
              failed
                ? failedText
                : (emptyText?.(q) ??
                  (q ? `No matches for “${q}”` : "Nothing to choose from"))
            }
          />
        )}
      </FormField>
      {failed ? (
        <div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setRefetchKey((n) => n + 1)}
          >
            {retryLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
