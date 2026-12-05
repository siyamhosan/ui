"use client";

import { TableIcon } from "lucide-react";

import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import {
  chooseHeaderRow,
  type HeaderRows,
  headerRowState,
} from "@/registry/bases/radix/components/header-row-picker-logic";
import { TruncatedText } from "@/registry/bases/radix/components/hint";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { SwitchField } from "@/registry/bases/radix/components/switch-field";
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

const STATE_BADGE = {
  header: { label: "Header row", tone: "success" },
  group: { label: "Group labels", tone: "info" },
} as const;

export function HeaderRowPicker({
  rows,
  value,
  onChange,
  maxColumns = 12,
  disabled,
  className,
}: {
  rows: readonly (readonly string[])[];
  value: HeaderRows;
  onChange(next: HeaderRows): void;
  maxColumns?: number;
  disabled?: boolean;
  className?: string;
}) {
  if (rows.length === 0)
    return (
      <EmptyState
        icon={TableIcon}
        title="No rows to show"
        description="Upload a file to choose its Header row."
        className={className}
      />
    );
  const width = Math.min(maxColumns, Math.max(...rows.map((r) => r.length), 1));
  const hidden = Math.max(...rows.map((r) => r.length)) - width;
  return (
    <div
      data-slot="header-row-picker"
      className={cn(
        "min-w-0 overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-edge px-3 py-2">
        <p className="text-sm text-muted-foreground">
          Click the row with the column names. Rows above it are skipped.
          {hidden > 0 ? ` Showing ${width} of ${width + hidden} columns.` : ""}
        </p>
        <SwitchField
          label="Combine with the row above"
          description="For files with group labels over the column names."
          checked={value.groupRowIndex !== null}
          disabled={disabled || value.headerRowIndex === 0}
          onChange={(on) =>
            onChange({
              headerRowIndex: value.headerRowIndex,
              groupRowIndex: on ? value.headerRowIndex - 1 : null,
            })
          }
        />
      </div>
      <div className="overflow-x-auto">
        <Table className="table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead className="w-36 pl-3">Row</TableHead>
              {Array.from({ length: width }, (_, i) => (
                <TableHead key={i} className="w-32">
                  Column {i + 1}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, r) => {
              const state = headerRowState(r, value);
              const badge =
                state === "header" || state === "group"
                  ? STATE_BADGE[state]
                  : null;
              return (
                <TableRow
                  key={r}
                  data-slot="header-row-picker-row"
                  data-state={state}
                  className={cn(
                    state === "skipped" && "text-muted-foreground",
                    state === "header" && "bg-accent/50 font-medium",
                  )}
                >
                  <TableCell className="py-1.5 pl-3">
                    {badge ? (
                      <StatusBadge
                        tone={badge.tone}
                        label={`${r + 1} · ${badge.label}`}
                        density="compact"
                      />
                    ) : (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        disabled={disabled}
                        aria-label={`Use row ${r + 1} as the Header row${state === "skipped" ? " (skipped now)" : ""}`}
                        onClick={() => onChange(chooseHeaderRow(value, r))}
                      >
                        {r + 1} · Use as header
                      </Button>
                    )}
                  </TableCell>
                  {Array.from({ length: width }, (_, c) => (
                    <TableCell key={c} className="py-1.5">
                      <TruncatedText className="text-xs">
                        {row[c] ?? ""}
                      </TruncatedText>
                    </TableCell>
                  ))}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
