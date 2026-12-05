"use client";

import { useState } from "react";

import {
  holdItems,
  type LoadState,
  nextHeld,
  resolveLoad,
} from "@/registry/bases/radix/components/resource-rows-logic";

/** Keeps the previous rows on screen while a list refetches, instead of flashing empty. */
export function useResourceRows<T>(
  items: readonly T[],
  load: LoadState = {},
): { rows: readonly T[]; load: LoadState } {
  const [held, setHeld] = useState<readonly T[]>(items);
  // Adjusting state while rendering is the supported way to derive "last rows".
  const kept = nextHeld(items, held, load);
  if (kept !== held) setHeld(kept);
  const rows = holdItems(items, held, load);
  return { rows, load: resolveLoad(load, rows.length) };
}
