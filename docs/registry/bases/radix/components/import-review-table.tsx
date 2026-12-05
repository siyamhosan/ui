"use client";

import { FileSearchIcon, Undo2Icon, WrenchIcon } from "lucide-react";
import { type ReactNode, useState } from "react";

import {
  EmptyState,
  NoResultsState,
} from "@/registry/bases/radix/components/empty-state";
import { Hint } from "@/registry/bases/radix/components/hint";
import {
  countRows,
  filterRows,
  importBlocker,
  type ImportFilter,
  type ImportRowStatus,
} from "@/registry/bases/radix/components/import-review-logic";
import { SegmentedControl } from "@/registry/bases/radix/components/segmented-control";
import {
  StatusBadge,
  type StatusTone,
} from "@/registry/bases/radix/components/status-badge";
import { ViewSkeleton } from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/bases/radix/ui/table";

export type {
  ImportFilter,
  ImportRowStatus,
} from "@/registry/bases/radix/components/import-review-logic";

export type ImportRow<T> = {
  id: string;
  /** The parsed record; omit it when only row numbers and messages are available. */
  raw?: T;
  status: ImportRowStatus;
  messages?: readonly string[];
};

export type ImportColumn<T> = {
  id: string;
  header: string;
  cell(raw: T | undefined, row: ImportRow<T>): ReactNode;
};

const STATUS: Record<ImportRowStatus, { label: string; tone: StatusTone }> = {
  ok: { label: "Ready", tone: "success" },
  warning: { label: "Warning", tone: "warning" },
  error: { label: "Error", tone: "error" },
  skipped: { label: "Skipped", tone: "neutral" },
};
const FILTERS: { id: ImportFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "error", label: "Errors" },
  { id: "warning", label: "Warnings" },
  { id: "ok", label: "Ready" },
  { id: "skipped", label: "Skipped" },
];
const PAGE = 25;
const ROW = "h-12";

export function ImportReviewTable<T>({
  rows,
  columns,
  filter,
  onFilterChange,
  renderFix,
  onSkip,
  onSkipMany,
  onRestore,
  loading,
  empty,
  className,
}: {
  rows: readonly ImportRow<T>[];
  columns: readonly ImportColumn<T>[];
  filter: ImportFilter;
  onFilterChange(next: ImportFilter): void;
  /** Inline editor for a row; call `done()` to close it. Error and warning rows get a Fix button. */
  renderFix?(row: ImportRow<T>, done: () => void): ReactNode;
  onSkip?(id: string): void;
  /** Bulk skip for "Skip all errors"; falls back to `onSkip` per row. */
  onSkipMany?(ids: string[]): void;
  onRestore?(id: string): void;
  loading?: boolean;
  /** Shown when `rows` is empty. */
  empty?: ReactNode;
  className?: string;
}) {
  const [fixing, setFixing] = useState<string | null>(null);
  const [shown, setShown] = useState(PAGE);
  const counts = countRows(rows);
  const visible = filterRows(rows, filter);
  const page = visible.slice(0, shown);
  const blocker = importBlocker(counts);
  const span = columns.length + 4;
  const numbers = new Map(rows.map((r, i) => [r.id, i + 1]));
  const canSkipErrors = counts.error > 0 && !!(onSkipMany ?? onSkip);
  const skipErrors = () => {
    const ids = rows.filter((r) => r.status === "error").map((r) => r.id);
    if (onSkipMany) onSkipMany(ids);
    else for (const id of ids) onSkip?.(id);
  };

  if (loading) {
    return (
      <div aria-busy="true" className={className}>
        <output className="sr-only">Checking rows</output>
        <ViewSkeleton variant="table" rows={6} />
      </div>
    );
  }
  if (rows.length === 0) {
    return (
      empty ?? (
        <EmptyState
          title="No rows found"
          description="There is nothing to review yet."
          icon={FileSearchIcon}
          className={className}
        />
      )
    );
  }
  return (
    <div
      data-slot="import-review-table"
      className={cn("grid min-w-0 gap-3", className)}
    >
      <SegmentedControl
        label="Filter rows by status"
        value={filter}
        options={FILTERS.map((f) => ({
          ...f,
          value: f.id,
          count: counts[f.id],
        }))}
        onChange={(id) => {
          setShown(PAGE);
          onFilterChange(id);
        }}
      />
      <div className="flex min-h-7 flex-wrap items-center justify-between gap-2">
        <p
          aria-live="polite"
          className={cn(
            "text-sm",
            blocker ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {blocker ?? `${counts.ok + counts.warning} rows will be imported.`}
        </p>
        {canSkipErrors ? (
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={skipErrors}
          >
            Skip all {counts.error} {counts.error === 1 ? "error" : "errors"}
          </Button>
        ) : null}
      </div>
      <div className="min-h-72 min-w-0 overflow-x-auto rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]">
        <Table
          className="table-fixed"
          style={{ minWidth: `${33 + columns.length * 9}rem` }}
        >
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              {columns.map((c) => (
                <TableHead key={c.id}>{c.header}</TableHead>
              ))}
              <TableHead className="w-28">Status</TableHead>
              <TableHead className="w-56">Issue</TableHead>
              <TableHead className="w-36 text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {page.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={span} className="p-0">
                  <NoResultsState
                    title="No rows match this filter"
                    description="Choose another status to see more rows."
                    clearLabel="Show all rows"
                    onClear={() => onFilterChange("all")}
                    className="rounded-none border-0 bg-transparent shadow-none"
                  />
                </TableCell>
              </TableRow>
            ) : null}
            {page.map((row, i) => {
              const canFix =
                !!renderFix &&
                (row.status === "error" || row.status === "warning");
              return (
                <ImportRowView
                  key={row.id}
                  row={row}
                  index={numbers.get(row.id) ?? 0}
                  striped={i % 2 === 1}
                  columns={columns}
                  status={STATUS[row.status]}
                  span={span}
                  fixing={fixing === row.id}
                  fixEditor={
                    fixing === row.id
                      ? renderFix?.(row, () => setFixing(null))
                      : null
                  }
                  onFix={
                    canFix
                      ? () => setFixing(fixing === row.id ? null : row.id)
                      : undefined
                  }
                  onSkip={
                    onSkip && row.status !== "skipped"
                      ? () => onSkip(row.id)
                      : undefined
                  }
                  onRestore={
                    onRestore && row.status === "skipped"
                      ? () => onRestore(row.id)
                      : undefined
                  }
                />
              );
            })}
          </TableBody>
        </Table>
      </div>
      {visible.length > shown ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={() => setShown((n) => n + PAGE)}
        >
          Show {Math.min(PAGE, visible.length - shown)} more (
          {visible.length - shown} remaining)
        </Button>
      ) : null}
    </div>
  );
}

function ImportRowView<T>({
  row,
  index,
  striped,
  columns,
  status,
  span,
  fixing,
  fixEditor,
  onFix,
  onSkip,
  onRestore,
}: {
  row: ImportRow<T>;
  index: number;
  striped: boolean;
  columns: readonly ImportColumn<T>[];
  status: { label: string; tone: StatusTone };
  span: number;
  fixing: boolean;
  fixEditor: ReactNode;
  onFix?(): void;
  onSkip?(): void;
  onRestore?(): void;
}) {
  const skipped = row.status === "skipped";
  const issue = row.messages?.join(" ") ?? "";
  return (
    <>
      <TableRow
        data-slot="import-row"
        data-status={row.status}
        className={cn(
          ROW,
          striped && "bg-muted/40",
          skipped && "text-muted-foreground",
        )}
      >
        <TableCell className="text-xs text-muted-foreground tabular-nums">
          {index}
        </TableCell>
        {columns.map((c) => (
          <TableCell
            key={c.id}
            className={cn(
              "truncate",
              skipped && "line-through decoration-muted-foreground/40",
            )}
          >
            {c.cell(row.raw, row)}
          </TableCell>
        ))}
        <TableCell>
          <StatusBadge
            tone={status.tone}
            label={status.label}
            density="compact"
            className="w-fit"
          />
        </TableCell>
        <Hint content={issue} onlyWhenTruncated>
          <TableCell className="truncate text-xs text-muted-foreground">
            {issue || (
              <span aria-hidden="true" className="opacity-50">
                -
              </span>
            )}
          </TableCell>
        </Hint>
        <TableCell>
          <div className="flex items-center justify-end gap-1">
            {onFix ? (
              <Button
                type="button"
                variant="outline"
                size="xs"
                aria-expanded={fixing}
                aria-label={`Fix row ${index}`}
                onClick={onFix}
              >
                <WrenchIcon aria-hidden />
                Fix
              </Button>
            ) : null}
            {onSkip ? (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                aria-label={`Skip row ${index}`}
                onClick={onSkip}
              >
                Skip
              </Button>
            ) : null}
            {onRestore ? (
              <Button
                type="button"
                variant="outline"
                size="xs"
                aria-label={`Restore row ${index}`}
                onClick={onRestore}
              >
                <Undo2Icon aria-hidden />
                Restore
              </Button>
            ) : null}
          </div>
        </TableCell>
      </TableRow>
      {fixing ? (
        <TableRow data-slot="import-row-fix" className="bg-muted/30">
          <TableCell colSpan={span} className="whitespace-normal">
            {fixEditor}
          </TableCell>
        </TableRow>
      ) : null}
    </>
  );
}
