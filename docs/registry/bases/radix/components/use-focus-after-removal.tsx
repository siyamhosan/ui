"use client";

import { type RefObject, useCallback, useEffect, useState } from "react";

import { focusIndexAfterRemoval } from "@/registry/bases/radix/components/focus-after-removal-logic";

const DEFAULT_ROW = '[data-slot="row"]';
const defaultAnnounce = (name: string) => `Removed ${name}`;
const FOCUSABLE =
  'button:not([disabled]), a[href], [role="combobox"]:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** A live region only speaks when its text changes, so a repeat gets a trailing non-breaking space. */
export function freshAnnouncement(text: string, n: number): string {
  return text && n % 2 === 0 ? `${text}\u00a0` : text;
}

/** Moves focus to a neighbouring row when a removal resolves, since the removed row unmounts. */
export function useFocusAfterRemoval({
  listRef,
  containerRef,
  count,
  rowSelector = DEFAULT_ROW,
  announce = defaultAnnounce,
}: {
  listRef: RefObject<HTMLElement | null>;
  containerRef: RefObject<HTMLElement | null>;
  count: number;
  /** CSS selector that matches each row inside the list. */
  rowSelector?: string;
  /** Builds the screen reader message for a removed item. */
  announce?: (name: string) => string;
}) {
  const [pending, setPending] = useState<{
    index: number;
    count: number;
  } | null>(null);
  const [spoken, setSpoken] = useState({ text: "", n: 0 });

  const noteRemoval = useCallback(
    (index: number, name: string) => {
      setPending({ index, count });
      setSpoken((s) => ({ text: announce(name), n: s.n + 1 }));
    },
    [count, announce],
  );

  useEffect(() => {
    if (!pending || count >= pending.count) return;
    const target = focusIndexAfterRemoval(pending.index, pending.count);
    const row =
      target === null
        ? null
        : listRef.current?.querySelectorAll<HTMLElement>(rowSelector)[target];
    const control = row?.querySelector<HTMLElement>(FOCUSABLE);
    (control ?? containerRef.current)?.focus();
    setPending(null);
  }, [pending, count, listRef, containerRef, rowSelector]);

  return {
    announcement: freshAnnouncement(spoken.text, spoken.n),
    noteRemoval,
  };
}

export function RemovalAnnouncer({ message }: { message: string }) {
  return (
    <output aria-live="polite" className="sr-only">
      {message}
    </output>
  );
}
