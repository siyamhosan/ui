"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/bases/radix/ui/select";

export function CursorPager({
  hasNewer,
  hasOlder,
  onNewer,
  onOlder,
  pageSize,
  pageSizes = [25, 50, 100],
  onPageSizeChange,
  newerLabel = "Newer",
  olderLabel = "Older",
  label = "results",
  summary,
  busy,
  className,
}: {
  hasNewer: boolean;
  hasOlder: boolean;
  onNewer(): void;
  onOlder(): void;
  pageSize?: number;
  pageSizes?: readonly number[];
  onPageSizeChange?(size: number): void;
  newerLabel?: string;
  olderLabel?: string;
  /** Plural noun for the nav name, e.g. "audit events". */
  label?: string;
  /** Quiet text on the left, e.g. "Showing 50 events". Announced politely. */
  summary?: string;
  busy?: boolean;
  className?: string;
}) {
  return (
    <nav
      data-slot="cursor-pager"
      aria-label={`${label} pagination`}
      aria-busy={busy || undefined}
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm",
        className,
      )}
    >
      <p
        aria-live="polite"
        className="min-w-0 truncate text-muted-foreground tabular-nums"
      >
        {summary}
      </p>
      <div className="flex items-center gap-2">
        {onPageSizeChange && pageSize ? (
          <Select
            value={String(pageSize)}
            onValueChange={(v) => onPageSizeChange(Number(v))}
            disabled={busy}
          >
            <SelectTrigger size="sm" aria-label="Rows per page">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pageSizes.map((s) => (
                <SelectItem key={s} value={String(s)}>
                  {s} / page
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}
        <Button
          variant="outline"
          size="sm"
          disabled={!hasNewer}
          softDisabled={busy}
          onClick={onNewer}
        >
          <ChevronLeftIcon aria-hidden />
          {newerLabel}
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!hasOlder}
          softDisabled={busy}
          onClick={onOlder}
        >
          {olderLabel}
          <ChevronRightIcon aria-hidden />
        </Button>
      </div>
    </nav>
  );
}
