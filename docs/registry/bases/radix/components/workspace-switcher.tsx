"use client";

import { RefreshCwIcon } from "lucide-react";
import { useMemo } from "react";

import { SelectField } from "@/registry/bases/radix/components/select-field";
import {
  toOptions,
  type WorkspaceOption,
} from "@/registry/bases/radix/components/workspace-switcher-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export type { WorkspaceOption } from "@/registry/bases/radix/components/workspace-switcher-logic";

type Level = {
  /** Visible to screen readers; shown above the picker unless `compact`. */
  label: string;
  items: readonly WorkspaceOption[];
  value: string;
  onChange(id: string): void;
  placeholder?: string;
  /** Adds a selectable "none" row (e.g. "All projects"). */
  emptyLabel?: string;
  /** Why the picker is unavailable (needs the parent chosen first). */
  disabledReason?: string;
  /** Ids used recently, most recent first. */
  recentIds?: readonly string[];
};

export type WorkspaceSwitcherProps = {
  /** Top-level scope, e.g. organisations. */
  primary: Level;
  /** Optional nested scope that depends on the primary choice. */
  secondary?: Level;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  /** Hide the visible labels (topbar, sidebar header). Names stay for screen readers. */
  compact?: boolean;
  /** Stack the pickers vertically (sidebar) instead of wrapping in a row. */
  orientation?: "row" | "column";
  className?: string;
};

function LevelPicker({ level, compact }: { level: Level; compact?: boolean }) {
  const options = useMemo(
    () => toOptions(level.items, { recentIds: level.recentIds }),
    [level.items, level.recentIds],
  );
  return (
    <div
      className="min-w-0 flex-1 basis-48"
      data-slot="workspace-switcher-level"
    >
      <SelectField
        label={level.label}
        hideLabel={compact}
        size="sm"
        options={options}
        value={level.value}
        onChange={level.onChange}
        placeholder={level.placeholder ?? `Select ${level.label.toLowerCase()}`}
        searchPlaceholder={`Search ${level.label.toLowerCase()}…`}
        emptyLabel={level.emptyLabel}
        disabled={Boolean(level.disabledReason)}
        description={level.disabledReason}
      />
    </div>
  );
}

export function WorkspaceSwitcher({
  primary,
  secondary,
  loading,
  error,
  onRetry,
  compact,
  orientation = "row",
  className,
}: WorkspaceSwitcherProps) {
  return (
    <div
      data-slot="workspace-switcher"
      aria-busy={loading || undefined}
      className={cn(
        "flex min-w-0 gap-3",
        orientation === "column" ? "flex-col" : "flex-wrap",
        className,
      )}
    >
      {loading ? (
        <>
          <output className="sr-only">Loading</output>
          <Skeleton className="h-8 min-w-0 flex-1 basis-48" />
          {secondary ? (
            <Skeleton className="h-8 min-w-0 flex-1 basis-48" />
          ) : null}
        </>
      ) : error ? (
        <div
          role="alert"
          className="flex min-w-0 flex-wrap items-center gap-2 text-sm text-muted-foreground"
        >
          <span className="min-w-0 text-pretty">{error}</span>
          {onRetry ? (
            <Button size="xs" variant="outline" onClick={onRetry}>
              <RefreshCwIcon aria-hidden />
              Try again
            </Button>
          ) : null}
        </div>
      ) : (
        <>
          <LevelPicker level={primary} compact={compact} />
          {secondary ? (
            <LevelPicker level={secondary} compact={compact} />
          ) : null}
        </>
      )}
    </div>
  );
}
