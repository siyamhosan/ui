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

const PREFIX = "column-picker:";

function readStored(key: string): unknown {
  try {
    return JSON.parse(window.localStorage.getItem(PREFIX + key) ?? "null");
  } catch {
    return null;
  }
}

/** Tracks which table columns the viewer shows, remembered in this browser under `storageKey`. */
export function useColumnVisibility(
  storageKey: string,
  choices: readonly ColumnChoice[],
) {
  const [shown, setShown] = useState<Set<string>>(() =>
    shownColumns(choices, null),
  );
  const choicesRef = useRef(choices);
  useEffect(() => {
    choicesRef.current = choices;
  });
  useEffect(() => {
    setShown(shownColumns(choicesRef.current, readStored(storageKey)));
  }, [storageKey]);
  const keep = useCallback(
    (next: Set<string>) => {
      setShown(next);
      try {
        window.localStorage.setItem(
          PREFIX + storageKey,
          JSON.stringify(storedChoice(choices, next)),
        );
      } catch {
        // Blocked or full: the choice lasts until the page is left.
      }
    },
    [choices, storageKey],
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
