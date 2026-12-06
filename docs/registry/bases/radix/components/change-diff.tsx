"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import { type ReactNode, useState } from "react";

import {
  diffCounts,
  type DiffEntry,
  type DiffKind,
  diffRecords,
  formatDiffValue,
} from "@/registry/bases/radix/components/change-diff-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

const KIND_LABEL: Record<DiffKind, string> = {
  added: "Added",
  removed: "Removed",
  changed: "Changed",
  unchanged: "Unchanged",
};

function Side({
  sign,
  srLabel,
  children,
}: {
  sign: "add" | "remove";
  srLabel: string;
  children: ReactNode;
}) {
  const Icon = sign === "add" ? PlusIcon : MinusIcon;
  return (
    <div
      data-side={sign}
      className={cn(
        "flex min-w-0 items-start gap-1.5 rounded-md px-2 py-1 font-mono text-[13px] break-words",
        sign === "add"
          ? "bg-success/10"
          : "bg-destructive/10 line-through decoration-destructive/40",
      )}
    >
      <Icon aria-hidden className="mt-0.5 size-3 shrink-0" />
      <span className="sr-only">{srLabel}: </span>
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </div>
  );
}

function DiffRow({
  entry,
  label,
  format,
}: {
  entry: DiffEntry;
  label: string;
  format?: (value: unknown) => ReactNode;
}) {
  const show = (v: unknown) => (format ? format(v) : formatDiffValue(v));
  return (
    <li
      data-slot="diff-row"
      data-kind={entry.kind}
      className="grid min-w-0 gap-1.5 px-3 py-2.5 @md/diff:grid-cols-[10rem_minmax(0,1fr)] @md/diff:gap-3"
    >
      <div className="min-w-0 text-xs font-medium text-muted-foreground">
        <span className="break-words">{label}</span>
        <span className="sr-only"> ({KIND_LABEL[entry.kind]})</span>
      </div>
      <div className="grid min-w-0 gap-1">
        {entry.kind === "unchanged" ? (
          <span className="font-mono text-[13px] wrap-anywhere text-muted-foreground">
            {show(entry.after)}
          </span>
        ) : (
          <>
            {entry.kind !== "added" ? (
              <Side sign="remove" srLabel="Before">
                {show(entry.before)}
              </Side>
            ) : null}
            {entry.kind !== "removed" ? (
              <Side sign="add" srLabel="After">
                {show(entry.after)}
              </Side>
            ) : null}
          </>
        )}
      </div>
    </li>
  );
}

export function ChangeDiff({
  before,
  after,
  labels,
  format,
  className,
}: {
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  /** Dotted path to human label, e.g. { "address.city": "City" }. Falls back to the path. */
  labels?: Record<string, string>;
  /** Per-path renderer, e.g. dates through LocalTime. */
  format?: Record<string, (value: unknown) => ReactNode>;
  className?: string;
}) {
  const [showAll, setShowAll] = useState(false);
  const entries = diffRecords(before, after);
  const counts = diffCounts(entries);
  const changedCount = entries.length - counts.unchanged;
  const visible = showAll
    ? entries
    : entries.filter((e) => e.kind !== "unchanged");

  return (
    <div
      data-slot="change-diff"
      className={cn(
        "@container/diff min-w-0 overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-edge bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
        <span aria-live="polite">
          {changedCount === 0
            ? "No changes"
            : `${changedCount} ${changedCount === 1 ? "change" : "changes"}${
                counts.added || counts.removed
                  ? ` (${counts.added} added, ${counts.removed} removed)`
                  : ""
              }`}
        </span>
        {counts.unchanged > 0 ? (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            aria-expanded={showAll}
            onClick={() => setShowAll((v) => !v)}
          >
            {showAll ? "Hide" : "Show"} {counts.unchanged} unchanged
          </Button>
        ) : null}
      </div>
      {visible.length === 0 ? (
        <p className="px-3 py-4 text-center text-sm text-muted-foreground">
          Nothing differs between the two versions.
        </p>
      ) : (
        <ul className="divide-y divide-edge">
          {visible.map((entry) => (
            <DiffRow
              key={entry.path}
              entry={entry}
              label={labels?.[entry.path] ?? entry.path}
              format={format?.[entry.path]}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
