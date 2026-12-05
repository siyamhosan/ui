"use client";

import { Undo2Icon } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import type {
  FixGridField,
  FixGridRow,
} from "@/registry/bases/radix/components/import-fix-grid";
import type { ImportRowStatus } from "@/registry/bases/radix/components/import-review-logic";

import { NoResultsState } from "@/registry/bases/radix/components/empty-state";
import {
  bareControl,
  InputShell,
} from "@/registry/bases/radix/components/field-shell";
import { FilterSearch } from "@/registry/bases/radix/components/filter-bar";
import { TruncatedText } from "@/registry/bases/radix/components/hint";
import { PaginationBar } from "@/registry/bases/radix/components/pagination-bar";
import {
  SegmentedControl,
  type SegmentedOption,
} from "@/registry/bases/radix/components/segmented-control";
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

export type PagedFixRow = FixGridRow & {
  /** The row's number in the file (1 = first data row), kept when rows are reordered or filtered. */
  n: number;
};

const STATUS: Record<ImportRowStatus, { label: string; tone: StatusTone }> = {
  ok: { label: "Ready", tone: "success" },
  warning: { label: "Heads-up", tone: "warning" },
  error: { label: "Error", tone: "error" },
  skipped: { label: "Skipped", tone: "neutral" },
};

export function ImportFixPagedGrid<V extends string>({
  rows,
  fields,
  views,
  view,
  onViewChange,
  search,
  onSearchChange,
  searchPlaceholder = "Find a row",
  total,
  page,
  pageSize,
  onPageChange,
  verdict,
  blocked,
  banner,
  toolbar,
  onEdit,
  onSkip,
  onRestore,
  outcomeHeader = "What happens",
  loading,
  onClearFilters,
  className,
}: {
  /** The visible page only. */
  rows: readonly PagedFixRow[];
  fields: readonly FixGridField[];
  /** Status views with true counts over the whole file. */
  views: readonly SegmentedOption<V>[];
  view: V | null;
  onViewChange(next: V): void;
  search: string;
  onSearchChange(next: string): void;
  searchPlaceholder?: string;
  /** Rows matching the view, search and any narrowing (true total). */
  total: number;
  /** 1-based. */
  page: number;
  pageSize: number;
  onPageChange(page: number): void;
  /** One line: what imports, or what blocks it. */
  verdict: ReactNode;
  /** The verdict reads as a blocker (red). */
  blocked?: boolean;
  /** Above the table, e.g. "Showing one problem: … · Show all". */
  banner?: ReactNode;
  /** Extra controls at the end of the toolbar (e.g. a download button). */
  toolbar?: ReactNode;
  onEdit?(id: string, key: string, value: string): void;
  onSkip?(id: string): void;
  onRestore?(id: string): void;
  outcomeHeader?: string;
  loading?: boolean;
  /** Shown on an empty page: puts the view and search back. */
  onClearFilters(): void;
  className?: string;
}) {
  const span = fields.length + 4;
  return (
    <div
      data-slot="import-fix-paged-grid"
      className={cn(
        "min-w-0 overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]",
        className,
      )}
    >
      <div className="grid min-w-0 gap-2 border-b border-edge px-3 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          <SegmentedControl
            label="Show rows"
            value={view}
            options={views}
            onChange={onViewChange}
          />
          <FilterSearch
            value={search}
            onValueChange={onSearchChange}
            placeholder={searchPlaceholder}
            className="min-w-40 flex-1"
          />
          {toolbar ? (
            <div className="flex flex-wrap items-center gap-2">{toolbar}</div>
          ) : null}
        </div>
        <p
          aria-live="polite"
          className={cn(
            "min-w-0 text-xs",
            blocked ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {verdict}
        </p>
        {banner}
      </div>
      {loading ? (
        <div aria-busy="true" className="p-3">
          <output className="sr-only">Checking rows</output>
          <ViewSkeleton variant="table" rows={8} />
        </div>
      ) : (
        <Table className="min-w-[60rem] table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead className="w-16 pl-3">Row</TableHead>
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
            {rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={span} className="p-0">
                  <NoResultsState
                    title="No rows here"
                    description="Nothing in the file matches this view or search."
                    clearLabel="Show all rows"
                    onClear={onClearFilters}
                    className="rounded-none border-0 bg-transparent shadow-none"
                  />
                </TableCell>
              </TableRow>
            ) : null}
            {rows.map((row) => (
              <PagedFixRowView
                key={row.id}
                row={row}
                fields={fields}
                onEdit={onEdit}
                onSkip={onSkip}
                onRestore={onRestore}
              />
            ))}
          </TableBody>
        </Table>
      )}
      {total > pageSize ? (
        <div className="border-t border-edge px-3 py-2">
          <PaginationBar
            page={page}
            total={total}
            pageSize={pageSize}
            onPageChange={onPageChange}
            label="rows"
          />
        </div>
      ) : null}
    </div>
  );
}

function PagedFixRowView({
  row,
  fields,
  onEdit,
  onSkip,
  onRestore,
}: {
  row: PagedFixRow;
  fields: readonly FixGridField[];
  onEdit?(id: string, key: string, value: string): void;
  onSkip?(id: string): void;
  onRestore?(id: string): void;
}) {
  const n = row.n.toLocaleString("en-US");
  const skipped = row.status === "skipped";
  const issue = row.messages?.join(" ") ?? "";
  const issueId = `fix-paged-issue-${row.id}`;
  const s = STATUS[row.status];
  return (
    <TableRow
      data-slot="import-fix-row"
      data-status={row.status}
      className={cn(
        row.status === "error" && "bg-destructive/[0.04]",
        skipped && "text-muted-foreground",
      )}
    >
      <TableCell className="pl-3 text-xs text-muted-foreground tabular-nums">
        {n}
      </TableCell>
      <TableCell className="py-1.5 whitespace-normal">
        <div className="grid min-w-0 justify-items-start gap-0.5">
          <StatusBadge tone={s.tone} label={s.label} density="compact" />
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
              <PagedCellInput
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
                  skipped && "line-through decoration-muted-foreground/40",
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
}

function PagedCellInput({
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
  const sent = useRef<string | null>(null);
  useEffect(() => {
    setDraft(value);
    sent.current = null;
  }, [value]);
  const commit = () => {
    if (draft === value || draft === sent.current) return;
    sent.current = draft;
    onCommit(draft);
  };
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
