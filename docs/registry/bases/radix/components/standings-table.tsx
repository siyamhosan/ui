"use client";

import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from "lucide-react";
import { Fragment, type ReactNode } from "react";

import { Callout } from "@/registry/bases/radix/components/callout";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import {
  type CutLine,
  cutLinesByIndex,
  describeMovement,
  OUTCOME,
  type Outcome,
  rankLabel,
  tiedIds,
  type TieEntry,
  tieGroups,
} from "@/registry/bases/radix/components/standings-table-logic";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { ValueBar } from "@/registry/bases/radix/components/value-bar";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/bases/radix/ui/table";

export type StandingsColumn<R> = {
  id: string;
  header: string;
  align?: "end";
  /** Pins the column beside the rank when the table scrolls sideways. */
  sticky?: boolean;
  /** Cell content. Defaults to the value. */
  render?(row: R): ReactNode;
  /** Numeric value; with `barMax` the cell also draws a proportional bar. */
  value?(row: R): number;
  barMax?: number;
};

export type StandingsTableProps<R> = {
  /** Sorted best first. */
  rows: readonly R[];
  rowKey(row: R): string;
  /** Plain-text name, for ties and screen readers. */
  rowLabel(row: R): string;
  rank(row: R): number;
  /** Explicit tie flag; wins over inference. Leave out to treat equal ranks as tied. */
  tied?(row: R): boolean | undefined;
  /** Rank column header. */
  rankHeader?: string;
  columns: readonly StandingsColumn<R>[];
  /** Places gained since the last round; positive = up. */
  movement?(row: R): number | undefined;
  outcome?(row: R): Outcome | undefined;
  /** Replaces the default badge words per outcome (e.g. "Qualified"). */
  outcomeLabels?: Partial<Record<Outcome, string>>;
  /** Short note under the outcome badge, e.g. "via head-to-head". */
  outcomeDetail?(row: R): ReactNode;
  /** Outcome column header. */
  outcomeHeader?: string;
  cutLines?: readonly CutLine[];
  /** Offers "Resolve" for each group of rows sharing a rank. */
  onResolveTie?(ids: string[]): void;
  /** Highlights the viewer's own row. */
  highlight?: { match(row: R): boolean; label: string };
  /** Footer cells keyed by column id. */
  totals?: Record<string, ReactNode>;
  /** Short rule shown under the table, e.g. how ties are broken. */
  tiebreakNote?: ReactNode;
  caption: string;
  density?: "compact" | "cosy";
  /** Tailwind max-height class; the header stays pinned while rows scroll. */
  maxHeightClassName?: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  /** Replaces the default empty state. */
  empty?: ReactNode;
  className?: string;
};

const RANK_W = "w-16 min-w-16 max-w-16";

const RANK_CHIP = {
  gold: "bg-medal-gold text-medal-ink shadow-[var(--depth-sm)]",
  silver: "bg-medal-silver text-medal-ink shadow-[var(--depth-sm)]",
  bronze: "bg-medal-bronze text-medal-ink shadow-[var(--depth-sm)]",
  rest: "bg-muted text-muted-foreground",
} as const;

function podium(rank: number | undefined): "gold" | "silver" | "bronze" | null {
  return rank === 1
    ? "gold"
    : rank === 2
      ? "silver"
      : rank === 3
        ? "bronze"
        : null;
}

export function StandingsTable<R>({
  rows,
  rowKey,
  rowLabel,
  rank,
  tied: tiedFlag,
  rankHeader = "Rank",
  columns,
  movement,
  outcome,
  outcomeLabels,
  outcomeDetail,
  outcomeHeader = "Outcome",
  cutLines = [],
  onResolveTie,
  highlight,
  totals,
  tiebreakNote,
  caption,
  density = "cosy",
  maxHeightClassName,
  loading,
  error,
  onRetry,
  empty,
  className,
}: StandingsTableProps<R>) {
  const ranks = rows.map(rank);
  const entries: TieEntry[] = rows.map((r) => ({
    id: rowKey(r),
    rank: rank(r),
    tied: tiedFlag?.(r),
  }));
  const ties = tieGroups(entries);
  const tiedSet = tiedIds(entries);
  const lines = cutLinesByIndex(ranks, cutLines);
  const compact = density === "compact";
  const pad = compact ? "py-1.5" : "py-2.5";
  const colSpan = columns.length + 1 + (outcome ? 1 : 0);
  const head = "sticky top-0 z-20 bg-surface-sunken";

  const cell = (c: StandingsColumn<R>, r: R) => {
    const v = c.value?.(r);
    const content = c.render ? c.render(r) : v;
    return v !== undefined && c.barMax ? (
      <ValueBar value={v} max={c.barMax}>
        {content}
      </ValueBar>
    ) : (
      content
    );
  };

  const body = (
    <div
      data-slot="standings-table"
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      {onResolveTie && ties.size ? (
        <Callout tone="warning" compact title="Tied positions need a decision">
          <ul className="mt-1 grid gap-1">
            {[...ties].map(([r, ids]) => (
              <li key={r} className="flex flex-wrap items-center gap-2">
                <span className="min-w-0 text-xs">
                  {rankHeader} {r}:{" "}
                  {ids
                    .map((id) => {
                      const row = rows.find((x) => rowKey(x) === id);
                      return row ? rowLabel(row) : id;
                    })
                    .join(", ")}
                </span>
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => onResolveTie(ids)}
                >
                  Resolve tie
                </Button>
              </li>
            ))}
          </ul>
        </Callout>
      ) : null}
      <div className="min-w-0 overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]">
        <Table
          containerClassName={cn("overflow-y-auto", maxHeightClassName)}
          className="min-w-max"
        >
          <caption className="sr-only">{caption}</caption>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead scope="col" className={cn(head, "left-0", RANK_W)}>
                {rankHeader}
              </TableHead>
              {columns.map((c) => (
                <TableHead
                  key={c.id}
                  scope="col"
                  className={cn(
                    head,
                    c.align === "end" && "text-right",
                    c.sticky && "left-16 max-sm:shadow-[1px_0_0_var(--edge)]",
                  )}
                >
                  {c.header}
                </TableHead>
              ))}
              {outcome ? (
                <TableHead scope="col" className={head}>
                  {outcomeHeader}
                </TableHead>
              ) : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r, i) => {
              const key = rowKey(r);
              const self = highlight?.match(r) ?? false;
              const bg = self ? "bg-accent" : "bg-surface";
              const move = describeMovement(movement?.(r));
              const out = outcome?.(r);
              const tied = tiedSet.has(key);
              return (
                <Fragment key={key}>
                  <TableRow
                    aria-current={self || undefined}
                    data-highlight={self || undefined}
                    className={cn("hover:bg-transparent", bg)}
                  >
                    <TableCell
                      className={cn(
                        "sticky left-0 z-10",
                        RANK_W,
                        pad,
                        bg,
                        self && "shadow-[inset_3px_0_0_var(--primary)]",
                      )}
                    >
                      <span className="flex items-center gap-1.5">
                        <span
                          data-slot="standings-rank"
                          data-podium={podium(ranks[i]) ?? undefined}
                          className={cn(
                            "inline-grid h-6 min-w-6 place-items-center rounded-md px-1 text-xs font-bold tabular-nums",
                            RANK_CHIP[podium(ranks[i]) ?? "rest"],
                          )}
                        >
                          {rankLabel(ranks[i]!, tied)}
                        </span>
                        {move ? (
                          <span
                            className={cn(
                              "inline-flex",
                              move.dir === "up" && "text-success",
                              move.dir === "down" && "text-destructive",
                              move.dir === "same" && "text-muted-foreground",
                            )}
                          >
                            {move.dir === "up" ? (
                              <ArrowUpIcon className="size-3.5" aria-hidden />
                            ) : move.dir === "down" ? (
                              <ArrowDownIcon className="size-3.5" aria-hidden />
                            ) : (
                              <MinusIcon className="size-3.5" aria-hidden />
                            )}
                            <span className="sr-only">{move.text}</span>
                          </span>
                        ) : null}
                        {self ? (
                          <span className="sr-only">{highlight?.label}</span>
                        ) : null}
                      </span>
                    </TableCell>
                    {columns.map((c) => (
                      <TableCell
                        key={c.id}
                        className={cn(
                          pad,
                          c.align === "end" && "text-right tabular-nums",
                          c.sticky &&
                            cn(
                              "sticky left-16 z-10 font-medium max-sm:shadow-[1px_0_0_var(--edge)]",
                              bg,
                            ),
                        )}
                      >
                        {cell(c, r)}
                      </TableCell>
                    ))}
                    {outcome ? (
                      <TableCell className={pad}>
                        {out ? (
                          <StatusBadge
                            density="compact"
                            tone={OUTCOME[out].tone}
                            label={outcomeLabels?.[out] ?? OUTCOME[out].label}
                          />
                        ) : null}
                        {outcomeDetail?.(r) ? (
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            {outcomeDetail(r)}
                          </span>
                        ) : null}
                      </TableCell>
                    ) : null}
                  </TableRow>
                  {lines.get(i)?.map((line) => (
                    <TableRow
                      key={line.label}
                      aria-label={line.label}
                      className="border-0 hover:bg-transparent"
                    >
                      <TableCell colSpan={colSpan} className="h-0 p-0">
                        <span className="flex items-center gap-2 border-y border-dashed border-primary/50 bg-primary/5 px-3 py-0.5 text-[0.6875rem] font-medium text-primary">
                          {line.label}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </Fragment>
              );
            })}
          </TableBody>
          {totals ? (
            <TableFooter className="bg-muted">
              <TableRow className="hover:bg-transparent">
                <TableCell
                  className={cn("sticky left-0 z-10 bg-muted", RANK_W, pad)}
                />
                {columns.map((c, i) => (
                  <TableCell
                    key={c.id}
                    className={cn(
                      pad,
                      "font-medium",
                      c.align === "end" && "text-right tabular-nums",
                      c.sticky && "sticky left-16 z-10 bg-muted",
                    )}
                  >
                    {totals[c.id] ?? (i === 0 ? "Total" : null)}
                  </TableCell>
                ))}
                {outcome ? <TableCell className={pad} /> : null}
              </TableRow>
            </TableFooter>
          ) : null}
        </Table>
      </div>
      {tiebreakNote ? (
        <p className="text-xs text-pretty text-muted-foreground">
          {tiebreakNote}
        </p>
      ) : null}
    </div>
  );

  return (
    <ViewState
      label="standings"
      count={rows.length}
      loading={loading}
      error={error}
      onRetry={onRetry}
      skeleton="table"
      skeletonRows={6}
      empty={
        empty ?? (
          <EmptyState
            size="md"
            title="No standings yet"
            description="Rankings appear here once there are results."
          />
        )
      }
    >
      {body}
    </ViewState>
  );
}
