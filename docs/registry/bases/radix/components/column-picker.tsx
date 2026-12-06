"use client";

import { Columns3Icon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  type ColumnChoice,
  pickColumns,
  shownColumns,
  storedChoice,
  toggledColumns,
} from "@/registry/bases/radix/components/column-picker-logic";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/bases/radix/ui/dropdown-menu";

export type ColumnStorage = Pick<Storage, "getItem" | "setItem">;

function defaultStorage(): ColumnStorage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function readStored(storage: ColumnStorage | null, key: string): unknown {
  try {
    return JSON.parse(storage?.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

/** Tracks which table columns the viewer shows, remembered under `storageKey` in `localStorage` or the `storage` you pass. */
export function useColumnVisibility(
  storageKey: string,
  choices: readonly ColumnChoice[],
  storage?: ColumnStorage,
) {
  const [shown, setShown] = useState<Set<string>>(() =>
    shownColumns(choices, null),
  );
  const choicesRef = useRef(choices);
  const storageRef = useRef(storage);
  useEffect(() => {
    choicesRef.current = choices;
    storageRef.current = storage;
  });
  useEffect(() => {
    setShown(
      shownColumns(
        choicesRef.current,
        readStored(storageRef.current ?? defaultStorage(), storageKey),
      ),
    );
  }, [storageKey]);
  const keep = useCallback(
    (next: Set<string>) => {
      setShown(next);
      try {
        (storage ?? defaultStorage())?.setItem(
          storageKey,
          JSON.stringify(storedChoice(choices, next)),
        );
      } catch {
        // Blocked or full: the choice lasts until the page is left.
      }
    },
    [choices, storageKey, storage],
  );
  return {
    shown,
    toggle: (key: string) => keep(toggledColumns(choices, shown, key)),
    showAll: () => keep(new Set(choices.map((c) => c.key))),
    reset: () => keep(shownColumns(choices, null)),
    pick: <C extends { key: string }>(columns: readonly C[]) =>
      pickColumns(columns, shown),
  };
}

export function ColumnPicker({
  choices,
  visibility,
}: {
  choices: readonly ColumnChoice[];
  visibility: ReturnType<typeof useColumnVisibility>;
}) {
  const count = choices.filter((c) => visibility.shown.has(c.key)).length;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Columns3Icon aria-hidden />
          Columns
          <span className="text-muted-foreground tabular-nums">
            {count}/{choices.length}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="max-h-[min(70dvh,28rem)] w-56 overflow-y-auto"
      >
        <DropdownMenuLabel>Show columns</DropdownMenuLabel>
        {choices.map((c) => (
          <DropdownMenuCheckboxItem
            key={c.key}
            checked={visibility.shown.has(c.key)}
            disabled={c.locked}
            onSelect={(e) => e.preventDefault()}
            onCheckedChange={() => visibility.toggle(c.key)}
          >
            {c.label}
          </DropdownMenuCheckboxItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            visibility.showAll();
          }}
        >
          Show all
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            visibility.reset();
          }}
        >
          Reset to default
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
