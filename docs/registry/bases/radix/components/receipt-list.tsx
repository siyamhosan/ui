"use client";

import { ExternalLinkIcon } from "lucide-react";
import { useState } from "react";

import { LocalTime } from "@/registry/bases/radix/components/local-time";
import {
  countByStatus,
  filterReceipts,
  type Receipt,
  RECEIPT_META,
  receiptLines,
  type ReceiptStatus,
} from "@/registry/bases/radix/components/receipt-list-logic";
import { SegmentedControl } from "@/registry/bases/radix/components/segmented-control";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { TextField } from "@/registry/bases/radix/components/text-field";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";

export type {
  Receipt,
  ReceiptStatus,
} from "@/registry/bases/radix/components/receipt-list-logic";

// Fixed-width status column so rows do not shift when filtering.
export function ReceiptList({
  receipts,
  loading,
  error,
  onRetry,
  filterFrom = 6,
  label = "receipts",
  className,
}: {
  receipts: readonly Receipt[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  /** Show filter and search from this many rows up. */
  filterFrom?: number;
  /** Plural noun for announcements and empty copy. */
  label?: string;
  className?: string;
}) {
  const [status, setStatus] = useState<ReceiptStatus | "all">("all");
  const [query, setQuery] = useState("");
  const counts = countByStatus(receipts);
  const rows = filterReceipts(receipts, status, query);
  const filtering = status !== "all" || query.trim() !== "";
  const options = [
    { value: "all" as const, label: "All", count: receipts.length },
    ...(Object.keys(RECEIPT_META) as ReceiptStatus[])
      .filter((s) => counts[s] > 0)
      .map((s) => ({
        value: s,
        label: RECEIPT_META[s].label,
        count: counts[s],
      })),
  ];
  return (
    <div
      data-slot="receipt-list"
      className={cn("grid min-w-0 gap-3", className)}
    >
      {receipts.length >= filterFrom ? (
        <div className="flex flex-wrap items-end gap-2">
          <SegmentedControl<ReceiptStatus | "all">
            label="Filter by status"
            value={status}
            onChange={setStatus}
            options={options}
          />
          <TextField
            label="Search recipients"
            hideLabel
            placeholder="Search recipients"
            clearable
            value={query}
            onChange={setQuery}
            className="min-w-44 flex-1"
          />
        </div>
      ) : null}
      <ViewState
        label={label}
        count={rows.length}
        loading={loading}
        error={error}
        onRetry={onRetry}
        skeletonRows={3}
        emptyState={{
          title: `No ${label} yet`,
          description: "They appear here as soon as they are created.",
        }}
        noResults={
          filtering && receipts.length > 0
            ? {
                activeCount:
                  (status !== "all" ? 1 : 0) + (query.trim() ? 1 : 0),
                onClear: () => {
                  setStatus("all");
                  setQuery("");
                },
              }
            : undefined
        }
      >
        <ul className="divide-y divide-edge overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]">
          {rows.map((r) => {
            const { main, sub } = receiptLines(r);
            return (
              <li
                key={r.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 px-3.5 py-2 sm:grid-cols-[minmax(0,1fr)_7rem_9rem]"
              >
                <div className="min-w-0">
                  {r.href ? (
                    <a
                      href={r.href}
                      className="inline-flex max-w-full items-center gap-1 rounded-sm text-sm font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="truncate">{main}</span>
                      <ExternalLinkIcon
                        aria-hidden
                        className="size-3 shrink-0 text-muted-foreground"
                      />
                    </a>
                  ) : (
                    <p className="truncate text-sm font-medium">{main}</p>
                  )}
                  {sub ? (
                    <p className="truncate text-xs text-muted-foreground">
                      {sub}
                    </p>
                  ) : null}
                </div>
                <span className="justify-self-end sm:justify-self-start">
                  <StatusBadge
                    tone={RECEIPT_META[r.status].tone}
                    label={RECEIPT_META[r.status].label}
                  />
                </span>
                <span className="col-span-2 text-xs text-muted-foreground tabular-nums sm:col-span-1 sm:text-right">
                  {r.at ? <LocalTime value={r.at} /> : null}
                </span>
              </li>
            );
          })}
        </ul>
      </ViewState>
    </div>
  );
}
