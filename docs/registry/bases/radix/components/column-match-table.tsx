"use client";

import { ArrowRightIcon, CheckIcon, Columns3Icon } from "lucide-react";

import {
  analyzeMapping,
  IGNORE_TARGET,
  type MapColumn,
  type MapTarget,
} from "@/registry/bases/radix/components/column-mapper-logic";
import {
  columnMatchState,
  rowTone,
} from "@/registry/bases/radix/components/column-match-table-logic";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { TruncatedText } from "@/registry/bases/radix/components/hint";
import { SelectField } from "@/registry/bases/radix/components/select-field";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { cn } from "@/registry/bases/radix/lib/utils";
import { TONE_VAR } from "@/registry/bases/radix/ui/badge";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/bases/radix/ui/table";

export function ColumnMatchTable({
  columns,
  targets,
  onChange,
  onClearAll,
  disabled,
  autoLabel,
  ignorable,
  className,
}: {
  columns: readonly MapColumn[];
  targets: readonly MapTarget[];
  /** `target` is null for "do not import"; `index` is the column position. */
  onChange(source: string, target: string | null, index: number): void;
  onClearAll?(): void;
  disabled?: boolean;
  /** Word for an automatic match, e.g. "Remembered". Default "Name match". */
  autoLabel?: string;
  /** Offers "Ignore" for a column left out on purpose; `onChange` then gets `IGNORE_TARGET`. */
  ignorable?: boolean;
  className?: string;
}) {
  const report = analyzeMapping(columns, targets);
  const options = [
    ...(ignorable
      ? [
          {
            value: IGNORE_TARGET,
            label: "Ignore",
            description: "Leave it out on purpose",
            group: undefined,
          },
        ]
      : []),
    ...targets.map((t) => ({
      value: t.key,
      label: t.label,
      description: t.required ? "Required" : undefined,
      group: t.group,
    })),
  ];
  const ignoredCount = columns.filter((c) => c.ignored).length;
  const repeated = columns.filter((c) => c.repeatOf && !c.target).length;
  const required = targets.filter((t) => t.required);
  const missing = new Set(report.missingRequired.map((t) => t.key));

  if (columns.length === 0)
    return (
      <EmptyState
        icon={Columns3Icon}
        title="No columns to match"
        description="Upload a file with a header row to match its columns."
        className={className}
      />
    );

  return (
    <div
      data-slot="column-match-table"
      className={cn(
        "min-w-0 overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-edge px-3 py-2">
        <p aria-live="polite" className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground tabular-nums">
            {report.mapped + repeated}
          </span>{" "}
          of {columns.length} columns imported
          {ignoredCount > 0 ? (
            <>
              {" · "}
              <span className="tabular-nums">{ignoredCount}</span> ignored
            </>
          ) : null}
        </p>
        <ul
          aria-label="Required fields"
          className="flex flex-wrap items-center gap-1.5"
        >
          {required.map((t) => (
            <li key={t.key}>
              <StatusBadge
                tone={missing.has(t.key) ? "warning" : "success"}
                icon={missing.has(t.key) ? undefined : CheckIcon}
                dot={missing.has(t.key)}
                density="compact"
                label={missing.has(t.key) ? `${t.label} missing` : t.label}
              />
            </li>
          ))}
          {onClearAll ? (
            <li>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled={disabled || report.mapped === 0}
                onClick={onClearAll}
              >
                Clear all
              </Button>
            </li>
          ) : null}
        </ul>
      </div>
      <Table className="min-w-[44rem] table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className="w-[26%] pl-3">Column in your file</TableHead>
            <TableHead className="w-8" aria-hidden />
            <TableHead className="w-[26%]">Imports as</TableHead>
            <TableHead>Sample values</TableHead>
            <TableHead className="w-32 pr-3">Match</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {columns.map((c, i) => {
            const state = columnMatchState(c, report.duplicates, autoLabel);
            const tint = rowTone(state.kind);
            return (
              <TableRow
                key={i}
                data-slot="column-match-row"
                data-state={state.kind}
                className={cn(
                  (state.kind === "skipped" || state.kind === "ignored") &&
                    "text-muted-foreground",
                  // The row's state at a glance: mapped green, repeats blue, a look amber, twice red.
                  tint &&
                    cn(
                      TONE_VAR[tint],
                      "bg-[color-mix(in_oklab,var(--tone)_9%,var(--surface))] hover:bg-[color-mix(in_oklab,var(--tone)_15%,var(--surface))]",
                    ),
                )}
              >
                <TableCell className="pl-3">
                  <TruncatedText className="font-mono text-xs">
                    {c.source || "(no name)"}
                  </TruncatedText>
                </TableCell>
                <TableCell className="px-0 text-center">
                  <ArrowRightIcon
                    aria-hidden
                    className="inline size-3.5 text-muted-foreground"
                  />
                </TableCell>
                <TableCell className="py-1.5">
                  <SelectField
                    label={`Import ${c.source || `column ${i + 1}`} as`}
                    hideLabel
                    size="sm"
                    value={c.ignored ? IGNORE_TARGET : (c.target ?? "")}
                    onChange={(v) => onChange(c.source, v || null, i)}
                    options={options}
                    // A repeat reads as what it repeats; picking a field
                    // takes the column out of the repeat.
                    emptyLabel={c.repeatOf ? undefined : "Do not import"}
                    placeholder={c.repeatOf ?? "Do not import"}
                    disabled={disabled}
                  />
                </TableCell>
                <TableCell>
                  <TruncatedText
                    className="text-xs text-muted-foreground"
                    tip={c.samples.join(", ")}
                  >
                    {c.samples.length ? c.samples.join(" · ") : "No values"}
                  </TruncatedText>
                </TableCell>
                <TableCell className="pr-3">
                  <StatusBadge
                    tone={state.tone}
                    label={state.label}
                    density="compact"
                    dot={state.kind !== "skipped" && state.kind !== "ignored"}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
