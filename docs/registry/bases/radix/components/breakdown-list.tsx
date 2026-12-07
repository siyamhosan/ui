"use client";

import { type ReactNode, useId, useMemo, useState } from "react";

import {
  type BreakdownInput,
  prepareRows,
  rowAriaLabel,
  shareText,
} from "@/registry/bases/radix/components/breakdown-list-logic";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { TruncatedText } from "@/registry/bases/radix/components/hint";
import {
  type Tone,
  TONE_FILL,
} from "@/registry/bases/radix/components/segment-bar";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

type BreakdownItem = {
  id: string;
  label: ReactNode;
  /** Plain text for screen readers. Defaults to `label` when it is a string. */
  text?: string;
  secondary?: ReactNode;
  value: number;
  /** Bar colour. Default "info". */
  tone?: Tone;
  /** Renders the row as a link. */
  href?: string;
  /** Leading icon or avatar. */
  icon?: ReactNode;
};

type BreakdownListProps = {
  items: readonly BreakdownItem[];
  /** Share base. Default is the sum of the items. */
  total?: number;
  /** "max" makes the longest bar full width, "total" makes each bar its share. */
  barScale?: "max" | "total";
  sort?: "desc" | "none";
  /** Rows shown before the rest folds away. */
  maxRows?: number;
  collapseRest?: "other" | "show-more" | "none";
  otherLabel?: string;
  formatValue?: (n: number) => string;
  showShare?: boolean;
  showRank?: boolean;
  header?: { label: string; value: string; share?: string };
  onItemClick?: (item: BreakdownItem) => void;
  loading?: boolean;
  emptyState?: ReactNode;
  /** Replaces the list, such as a message with a retry button. */
  error?: ReactNode;
  ariaLabel?: string;
  size?: "sm" | "md";
  className?: string;
};

const defaultFormat = (n: number) => n.toLocaleString("en-US");

// Literal classes, since Tailwind must see them whole.
const GRID = {
  share:
    "grid grid-cols-[minmax(0,1fr)_6rem_2.5rem] items-center gap-x-3 gap-y-1.5 @md/bd:grid-cols-[minmax(0,1fr)_30%_6rem_2.5rem] @md/bd:gap-x-4",
  noShare:
    "grid grid-cols-[minmax(0,1fr)_6rem] items-center gap-x-3 gap-y-1.5 @md/bd:grid-cols-[minmax(0,1fr)_30%_6rem] @md/bd:gap-x-4",
} as const;
const BAR_CELL = {
  share: "order-last col-span-3 @md/bd:order-none @md/bd:col-span-1",
  noShare: "order-last col-span-2 @md/bd:order-none @md/bd:col-span-1",
} as const;

function BreakdownList({
  items,
  total,
  barScale = "max",
  sort = "desc",
  maxRows,
  collapseRest = "none",
  otherLabel = "Other",
  formatValue = defaultFormat,
  showShare = true,
  showRank = false,
  header,
  onItemClick,
  loading,
  emptyState,
  error,
  ariaLabel,
  size = "md",
  className,
}: BreakdownListProps) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const kind = showShare ? "share" : "noShare";

  const inputs = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        text:
          item.text ?? (typeof item.label === "string" ? item.label : item.id),
      })),
    [items],
  );
  const prepared = useMemo(
    () =>
      prepareRows<BreakdownItem & BreakdownInput>(inputs, {
        total,
        sort,
        maxRows,
        collapseRest,
        expanded,
        barScale,
      }),
    [inputs, total, sort, maxRows, collapseRest, expanded, barScale],
  );
  const text = size === "sm" ? "text-[13px]" : "text-sm";

  if (error)
    return (
      <div
        role="alert"
        data-slot="breakdown-list"
        data-state="error"
        className={cn(
          "rounded-lg border border-destructive/40 bg-surface p-4 text-sm text-destructive",
          className,
        )}
      >
        {error}
      </div>
    );

  if (loading)
    return (
      <output
        aria-busy="true"
        data-slot="breakdown-list"
        data-state="loading"
        className={cn("flex flex-col gap-3", className)}
      >
        <span className="sr-only">Loading</span>
        {Array.from({ length: maxRows ?? 5 }, (_, i) => (
          <span key={i} className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-2 w-full" />
          </span>
        ))}
      </output>
    );

  if (prepared.rows.length === 0)
    return (
      <div data-slot="breakdown-list" data-state="empty" className={className}>
        {emptyState ?? <EmptyState size="sm" title="No data for this period" />}
      </div>
    );

  const { rows, other, foldableCount } = prepared;
  const toggle = collapseRest === "show-more" && foldableCount > 0;

  return (
    <div
      data-slot="breakdown-list"
      data-state="ready"
      className={cn(
        "@container/bd flex w-full min-w-0 flex-col gap-2",
        text,
        className,
      )}
    >
      {header ? (
        <div
          aria-hidden
          className={cn(
            GRID[kind],
            "text-xs font-medium text-muted-foreground",
          )}
        >
          <span>{header.label}</span>
          <span className="hidden @md/bd:block" />
          <span className="text-right">{header.value}</span>
          {showShare ? (
            <span className="w-10 text-right">{header.share ?? "Share"}</span>
          ) : null}
        </div>
      ) : null}
      <ol
        id={listId}
        aria-label={ariaLabel}
        className="m-0 flex list-none flex-col gap-3 p-0"
      >
        {rows.map((row, i) => {
          const { item } = row;
          const href = item.href;
          const clickable = Boolean(href || onItemClick);
          const cells = (
            <>
              <span className="flex min-w-0 items-center gap-2">
                {showRank ? (
                  <span
                    aria-hidden
                    className="w-5 shrink-0 text-xs text-muted-foreground tabular-nums"
                  >
                    {i + 1}
                  </span>
                ) : null}
                {item.icon ? (
                  <span aria-hidden className="shrink-0">
                    {item.icon}
                  </span>
                ) : null}
                <span className="min-w-0">
                  <TruncatedText>{item.label}</TruncatedText>
                  {item.secondary ? (
                    <span className="block truncate text-xs text-muted-foreground">
                      {item.secondary}
                    </span>
                  ) : null}
                </span>
              </span>
              <span
                aria-hidden
                className={cn(BAR_CELL[kind], "h-2 rounded-full bg-muted")}
              >
                <span
                  data-slot="breakdown-bar"
                  className={cn(
                    "block h-full rounded-full transition-[width] duration-[var(--dur-base)] motion-reduce:transition-none",
                    TONE_FILL[item.tone ?? "info"],
                  )}
                  style={{ width: `${row.barPct}%` }}
                />
              </span>
              <span className="text-right font-medium tabular-nums">
                {formatValue(item.value)}
              </span>
              {showShare ? (
                <span className="w-10 text-right text-xs text-muted-foreground tabular-nums">
                  {shareText(row.share)}
                </span>
              ) : null}
            </>
          );
          const cls = cn(
            GRID[kind],
            "w-full rounded-md py-1 text-left outline-none",
            clickable &&
              "-mx-2 cursor-pointer px-2 hover:bg-accent/40 focus-visible:ring-[3px] focus-visible:ring-ring/50",
          );
          const label = rowAriaLabel(row, formatValue, showShare);
          return (
            <li key={item.id} data-slot="breakdown-row">
              {href ? (
                <a href={href} aria-label={label} className={cls}>
                  {cells}
                </a>
              ) : onItemClick ? (
                <button
                  type="button"
                  aria-label={label}
                  onClick={() => onItemClick(item)}
                  className={cls}
                >
                  {cells}
                </button>
              ) : (
                <div className={cls}>{cells}</div>
              )}
            </li>
          );
        })}
        {other ? (
          <li
            data-slot="breakdown-row"
            data-other
            className="text-muted-foreground"
          >
            <div className={cn(GRID[kind], "w-full py-1")}>
              <span className="truncate">
                {otherLabel} ({other.count})
              </span>
              <span
                aria-hidden
                className={cn(BAR_CELL[kind], "h-2 rounded-full bg-muted")}
              >
                <span
                  className="block h-full rounded-full bg-muted-foreground/40"
                  style={{ width: `${other.barPct}%` }}
                />
              </span>
              <span className="text-right font-medium tabular-nums">
                {formatValue(other.value)}
              </span>
              {showShare ? (
                <span className="w-10 text-right text-xs tabular-nums">
                  {shareText(other.share)}
                </span>
              ) : null}
            </div>
          </li>
        ) : null}
      </ol>
      {toggle ? (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded((e) => !e)}
          className="self-start rounded-sm text-xs font-medium text-muted-foreground underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {expanded ? "Show fewer" : `Show ${foldableCount} more`}
        </button>
      ) : null}
    </div>
  );
}

export { BreakdownList };
export type { BreakdownItem, BreakdownListProps };
