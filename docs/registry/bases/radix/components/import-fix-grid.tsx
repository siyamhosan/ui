"use client";

import { FileSearchIcon, Undo2Icon } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import {
  EmptyState,
  NoResultsState,
} from "@/registry/bases/radix/components/empty-state";
import {
  bareControl,
  InputShell,
} from "@/registry/bases/radix/components/field-shell";
import { TruncatedText } from "@/registry/bases/radix/components/hint";
import {
  countRows,
  filterRows,
  importBlocker,
  type ImportFilter,
  type ImportRowStatus,
} from "@/registry/bases/radix/components/import-review-logic";
import { LoadMore } from "@/registry/bases/radix/components/load-more";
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

export type FixGridField = {
  key: string;
  label: string;
  /** The cell is an input the user can correct in place. */
  editable?: boolean;
  /** Width class for the column, e.g. "w-48". */
  className?: string;
  mono?: boolean;
};

export type FixGridRow = {
  id: string;
  status: ImportRowStatus;
  values: Readonly<Record<string, string>>;
  /** Reasons in plain words, shown in the Issue column. */
  messages?: readonly string[];
  /** Which cells the reasons point at: outlined red (error) or amber (warning). */
  fieldIssues?: Readonly<Partial<Record<string, "error" | "warning">>>;
  /** What the import does with the row, e.g. "New team". */
  outcome?: ReactNode;
};

const STATUS: Record<ImportRowStatus, { label: string; tone: StatusTone }> = {
  ok: { label: "Ready", tone: "success" },
  warning: { label: "Heads-up", tone: "warning" },
  error: { label: "Error", tone: "error" },
  skipped: { label: "Skipped", tone: "neutral" },
};
const FILTERS: { value: ImportFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "error", label: "Errors" },
  { value: "warning", label: "Heads-up" },
  { value: "ok", label: "Ready" },
  { value: "skipped", label: "Skipped" },
];
const PAGE = 50;

export function ImportFixGrid({
  rows,
  fields,
  filter,
  onFilterChange,
  onEdit,
  onSkip,
  onSkipMany,
  onRestore,
  outcomeHeader = "What happens",
  loading,
  empty,
  toolbar,
  className,
}: {
  rows: readonly FixGridRow[];
  fields: readonly FixGridField[];
  filter: ImportFilter;
  onFilterChange(next: ImportFilter): void;
  onEdit?(id: string, key: string, value: string): void;
  onSkip?(id: string): void;
  /** Skips every error row at once, falling back to `onSkip` per row. */
  onSkipMany?(ids: string[]): void;
  onRestore?(id: string): void;
  outcomeHeader?: string;
  loading?: boolean;
  /** Shown when `rows` is empty. */
  empty?: ReactNode;
  /** Extra controls at the end of the filter row (e.g. a download button). */
  toolbar?: ReactNode;
  className?: string;
}) {
  const [shown, setShown] = useState(PAGE);
  const counts = countRows(rows);
  const visible = filterRows(rows, filter);
  const page = visible.slice(0, shown);
  const blocker = importBlocker(counts);
  const numbers = new Map(rows.map((r, i) => [r.id, i + 1]));
  const span = fields.length + 4;
  const canSkipErrors = counts.error > 0 && !!(onSkipMany ?? onSkip);
  const skipErrors = () => {
    const ids = rows.filter((r) => r.status === "error").map((r) => r.id);
    if (onSkipMany) onSkipMany(ids);
    else for (const id of ids) onSkip?.(id);
  };

  if (loading)
    return (
      <div aria-busy="true" className={className}>
        <output className="sr-only">Checking rows</output>
        <ViewSkeleton variant="table" rows={8} />
      </div>
    );
  if (rows.length === 0)
    return (
      empty ?? (
        <EmptyState
          title="No rows found"
          description="There is nothing to check yet."
          icon={FileSearchIcon}
          className={className}
        />
      )
    );

  return (
    <div
      data-slot="import-fix-grid"
      className={cn(
        "min-w-0 overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-edge px-3 py-2">
        <SegmentedControl
          label="Show rows"
          value={filter}
          options={FILTERS.map((f) => ({ ...f, count: counts[f.value] }))}
          onChange={(next) => {
            setShown(PAGE);
            onFilterChange(next);
          }}
        />
        <p
          aria-live="polite"
          className={cn(
            "min-w-0 flex-1 text-xs",
            blocker ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {blocker ?? `${counts.ok + counts.warning} rows will be imported.`}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {canSkipErrors ? (
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={skipErrors}
            >
              Skip {counts.error} error {counts.error === 1 ? "row" : "rows"}
            </Button>
          ) : null}
          {toolbar}
        </div>
      </div>
      <Table className="min-w-[60rem] table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className="w-10 pl-3">#</TableHead>
            <TableHead className="w-60">Check</TableHead>
            {fields.map((f) => (
              <TableHead key={f.key} className={f.className}>
                {f.label}
              </TableHead>
            ))}
            <TableHead className="w-32">{outcomeHeader}</TableHead>
            <TableHead className="w-24 pr-3 text-right">
              <span className="sr-only">Action</span>
            </TableHead>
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
          {page.map((row) => {
            const n = numbers.get(row.id) ?? 0;
            const skipped = row.status === "skipped";
            const issue = row.messages?.join(" ") ?? "";
            const issueId = `fix-grid-issue-${row.id}`;
            const s = STATUS[row.status];
            return (
              <TableRow
                key={row.id}
                data-slot="import-fix-row"
                data-status={row.status}
                className={cn(
                  row.status === "error" && "bg-destructive/[0.04]",
                  skipped && "text-muted-foreground",
                )}
              >
                <TableCell className="pl-3 text-xs text-muted-foreground">
                  {n}
                </TableCell>
                <TableCell className="py-1.5 whitespace-normal">
                  <div className="grid min-w-0 justify-items-start gap-0.5">
                    <StatusBadge
                      tone={s.tone}
                      label={s.label}
                      density="compact"
                    />
                    {issue ? (
                      <TruncatedText
                        id={issueId}
                        lines={2}
                        tip={issue}
                        className="text-xs text-muted-foreground"
                      >
                        {issue}
                      </TruncatedText>
                    ) : null}
                  </div>
                </TableCell>
                {fields.map((f) => {
                  const value = row.values[f.key] ?? "";
                  const flag = row.fieldIssues?.[f.key];
                  return (
                    <TableCell key={f.key} className="py-1.5">
                      {f.editable && onEdit && !skipped ? (
                        <FixGridCellInput
                          label={`${f.label}, row ${n}`}
                          value={value}
                          flag={flag}
                          mono={f.mono}
                          describedBy={flag ? issueId : undefined}
                          onCommit={(next) => onEdit(row.id, f.key, next)}
                        />
                      ) : (
                        <TruncatedText
                          className={cn(
                            "px-1 text-sm",
                            f.mono && "font-mono text-xs",
                            skipped &&
                              "line-through decoration-muted-foreground/40",
                          )}
                        >
                          {value || "—"}
                        </TruncatedText>
                      )}
                    </TableCell>
                  );
                })}
                <TableCell className="text-xs">
                  <TruncatedText>{row.outcome ?? ""}</TruncatedText>
                </TableCell>
                <TableCell className="pr-3 text-right">
                  {skipped && onRestore ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      aria-label={`Restore row ${n}`}
                      onClick={() => onRestore(row.id)}
                    >
                      <Undo2Icon aria-hidden />
                      Restore
                    </Button>
                  ) : !skipped && onSkip ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      aria-label={`Skip row ${n}`}
                      onClick={() => onSkip(row.id)}
                    >
                      Skip
                    </Button>
                  ) : null}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {visible.length > shown ? (
        <div className="border-t border-edge px-3 py-2">
          <LoadMore
            hasMore
            loading={false}
            onLoadMore={() => setShown((v) => v + PAGE)}
            label={`Show ${Math.min(PAGE, visible.length - shown)} more rows`}
          />
        </div>
      ) : null}
    </div>
  );
}

export function FixGridCellInput({
  label,
  value,
  flag,
  mono,
  describedBy,
  onCommit,
}: {
  label: string;
  value: string;
  flag?: "error" | "warning";
  mono?: boolean;
  describedBy?: string;
  onCommit(next: string): void;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const sent = useRef<string | null>(null);
  const commit = () => {
    if (draft === value || draft === sent.current) return;
    sent.current = draft;
    onCommit(draft);
  };
  // A virtualized row can scroll away (unmount) while its cell has focus:
  // save what was typed, since no blur comes.
  const latest = useRef({ draft, value, onCommit });
  latest.current = { draft, value, onCommit };
  useEffect(
    () => () => {
      const { draft: typed, value: saved, onCommit: save } = latest.current;
      if (typed !== saved && typed !== sent.current) save(typed);
    },
    [],
  );
  return (
    <InputShell
      invalid={flag === "error"}
      className={cn("[&>div]:h-8", flag === "warning" && "border-warning/70")}
    >
      <input
        aria-label={label}
        aria-invalid={flag === "error" || undefined}
        aria-describedby={describedBy}
        value={draft}
        placeholder={flag === "error" ? "Required" : undefined}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          } else if (e.key === "Escape") {
            setDraft(value);
          }
        }}
        className={cn(bareControl, "px-2 md:text-sm", mono && "font-mono")}
      />
    </InputShell>
  );
}
