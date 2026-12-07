"use client";

import type { ReactNode } from "react";

import {
  EMPTY_SELECTION,
  type QuerySelection,
  selectAllMatching,
  selectionBanner,
} from "@/registry/bases/radix/components/query-wide-selection-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type {
  QuerySelection,
  ToggleMods,
} from "@/registry/bases/radix/components/query-wide-selection-logic";
export {
  applyRangeSelection,
  EMPTY_SELECTION,
  isSelected,
  pageCheckState,
  selectionCount,
  setPage,
  toggleId,
} from "@/registry/bases/radix/components/query-wide-selection-logic";

export function QueryWideSelectionBar({
  selection,
  onChange,
  pageIds,
  total,
  label,
  meta,
  className,
}: {
  selection: QuerySelection;
  onChange(next: QuerySelection): void;
  pageIds: readonly string[];
  /** Rows matching the current query. */
  total: number;
  /** Plural noun, e.g. "registrations". */
  label: string;
  /** Extra context after the count, e.g. "3 already approved will be skipped". */
  meta?: ReactNode;
  className?: string;
}) {
  const banner = selectionBanner(selection, pageIds, total);
  const fmt = new Intl.NumberFormat();
  return (
    <div data-slot="query-wide-selection" className={cn("min-w-0", className)}>
      <output aria-live="polite" className="sr-only">
        {banner.kind === "offer"
          ? `All ${banner.pageCount} ${label} on this page selected. ${fmt.format(banner.total)} match.`
          : banner.kind === "all"
            ? `${fmt.format(banner.count)} ${label} selected.`
            : ""}
      </output>
      {banner.kind === "none" ? null : (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-edge bg-muted/40 px-3 py-1.5 text-sm">
          <span className="min-w-0 tabular-nums">
            {banner.kind === "offer"
              ? `All ${banner.pageCount} ${label} on this page are selected.`
              : `${fmt.format(banner.count)} ${label} selected${
                  banner.excluded > 0 ? ` (${banner.excluded} excluded)` : ""
                }.`}
          </span>
          {banner.kind === "offer" ? (
            <Button
              variant="link"
              size="sm"
              className="h-auto p-0"
              onClick={() => onChange(selectAllMatching())}
            >
              Select all {fmt.format(banner.total)} {label}
            </Button>
          ) : (
            <Button
              variant="link"
              size="sm"
              className="h-auto p-0"
              onClick={() => onChange(EMPTY_SELECTION)}
            >
              Clear selection
            </Button>
          )}
          {meta ? (
            <span className="min-w-0 text-xs text-muted-foreground">
              {meta}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}
