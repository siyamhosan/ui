"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { IconButton } from "@/registry/bases/radix/components/icon-button";
import { pagerState } from "@/registry/bases/radix/components/item-pager-logic";
import { cn } from "@/registry/bases/radix/lib/utils";

export function ItemPager({
  index,
  total,
  onPrev,
  onNext,
  label = "item",
  keys,
  className,
}: {
  /** 0-based position of the current item. */
  index: number;
  total: number;
  onPrev(): void;
  onNext(): void;
  /** Singular noun for the button names, e.g. "registration". */
  label?: string;
  /** Shortcut keys the page binds (e.g. "[" and "]"): a chip in each button, and its `aria-keyshortcuts`. */
  keys?: { prev: string; next: string };
  className?: string;
}) {
  const { hasPrev, hasNext, position } = pagerState(index, total);
  return (
    <div
      data-slot="item-pager"
      className={cn("inline-flex items-center gap-1", className)}
    >
      <IconButton
        aria-label={`Previous ${label}`}
        icon={<ChevronLeftIcon />}
        variant="outline"
        disabled={!hasPrev}
        onClick={onPrev}
        tooltip={Boolean(keys)}
        kbd={keys?.prev}
      />
      <span
        aria-live="polite"
        // Reserve the widest readout ("12 of 12") so stepping never shifts the buttons.
        style={{ minWidth: `${String(total).length * 2 + 4}ch` }}
        className="text-center text-xs text-muted-foreground tabular-nums"
      >
        {position} of {total}
      </span>
      <IconButton
        aria-label={`Next ${label}`}
        icon={<ChevronRightIcon />}
        variant="outline"
        disabled={!hasNext}
        onClick={onNext}
        tooltip={Boolean(keys)}
        kbd={keys?.next}
      />
    </div>
  );
}
