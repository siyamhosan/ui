"use client";

import { ArrowRightIcon, Columns3Icon } from "lucide-react";

import { Callout } from "@/registry/bases/radix/components/callout";
import {
  analyzeMapping,
  type MapColumn,
  type MapTarget,
} from "@/registry/bases/radix/components/column-mapper-logic";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { TruncatedText } from "@/registry/bases/radix/components/hint";
import { SelectField } from "@/registry/bases/radix/components/select-field";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type {
  MapColumn,
  MapTarget,
} from "@/registry/bases/radix/components/column-mapper-logic";

export function ColumnMapper({
  columns,
  targets,
  onChange,
  onClearAll,
  disabled,
  className,
}: {
  columns: readonly MapColumn[];
  targets: readonly MapTarget[];
  /** `target` is null for "do not import". */
  /** `index` is the column position, for callers whose headers can repeat. */
  onChange(source: string, target: string | null, index?: number): void;
  onClearAll?(): void;
  disabled?: boolean;
  className?: string;
}) {
  const report = analyzeMapping(columns, targets);
  const options = targets.map((t) => ({
    value: t.key,
    label: t.label,
    description: t.required ? "Required" : undefined,
  }));
  const dupeOf = (target: string | null) =>
    target ? report.duplicates[target] : undefined;
  return (
    <div
      data-slot="column-mapper"
      className={cn("grid min-w-0 gap-3", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p aria-live="polite" className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground tabular-nums">
            {report.mapped}
          </span>{" "}
          of {columns.length} columns mapped
          {report.skipped ? `, ${report.skipped} skipped` : ""}
        </p>
        {onClearAll ? (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disabled={disabled || report.mapped === 0}
            onClick={onClearAll}
          >
            Clear all
          </Button>
        ) : null}
      </div>
      {report.missingRequired.length ? (
        <Callout tone="warning" title="Required fields are not mapped">
          Map a column to{" "}
          {report.missingRequired.map((t) => t.label).join(", ")} to continue.
        </Callout>
      ) : null}
      {Object.keys(report.duplicates).length ? (
        <Callout tone="error" title="A field is mapped more than once">
          {Object.entries(report.duplicates)
            .map(([key, sources]) => {
              const label = targets.find((t) => t.key === key)?.label ?? key;
              return `${label}: ${sources.join(", ")}`;
            })
            .join(". ")}
          . Set all but one to "Do not import".
        </Callout>
      ) : null}
      {columns.length === 0 ? (
        <EmptyState
          icon={Columns3Icon}
          title="No columns to map"
          description="Upload a file with a header row to map its columns."
        />
      ) : null}
      <ul
        hidden={columns.length === 0}
        className="divide-y divide-edge overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]"
      >
        {columns.map((c, i) => (
          // Headers can repeat or be blank, so the position is the identity.
          <li
            key={i}
            data-slot="column-mapper-row"
            data-skipped={c.target ? undefined : true}
            className="grid gap-2 px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,16rem)] sm:gap-3"
          >
            <div className="grid min-w-0 gap-0.5">
              <TruncatedText className="font-mono text-sm">
                {c.source}
              </TruncatedText>
              <TruncatedText
                className="text-xs text-muted-foreground"
                tip={c.samples.join(", ")}
              >
                {c.samples.length
                  ? `e.g. ${c.samples.join(", ")}`
                  : "No values"}
              </TruncatedText>
            </div>
            <ArrowRightIcon
              aria-hidden
              className="hidden size-4 text-muted-foreground sm:block"
            />
            <div className="grid min-w-0 gap-1">
              <SelectField
                label={`Map ${c.source} to`}
                hideLabel
                value={c.target ?? ""}
                onChange={(v) => onChange(c.source, v || null, i)}
                options={options}
                emptyLabel="Do not import"
                placeholder="Do not import"
                disabled={disabled}
              />
              {/* Reserved slot: the badge fades in without moving the row. */}
              <div className="h-5">
                {dupeOf(c.target) ? (
                  <p
                    role="alert"
                    className="truncate text-xs/5 text-destructive"
                  >
                    Also mapped by another column
                  </p>
                ) : c.autoMatched && c.target ? (
                  <StatusBadge
                    tone="info"
                    label="Auto-matched"
                    density="compact"
                    dot={false}
                    className="w-fit"
                  />
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
