"use client";

import {
  AlertOctagonIcon,
  CheckCircle2Icon,
  InfoIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { type ReactNode, useState } from "react";

import { Collapse } from "@/registry/bases/radix/components/collapse";
import {
  countBySeverity,
  type FindingSeverity,
  orderFindings,
  summarizeFindings,
} from "@/registry/bases/radix/components/findings-list-logic";
import {
  StatusBadge,
  type StatusTone,
} from "@/registry/bases/radix/components/status-badge";
import {
  ViewState,
  type ViewStateProps,
} from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type Finding = {
  id: string;
  message: string;
  detail?: ReactNode;
  severity: FindingSeverity;
  /** Fix action: a Button or link. */
  action?: ReactNode;
};

const SEVERITY: Record<
  FindingSeverity,
  { tone: StatusTone; label: string; icon: typeof InfoIcon }
> = {
  error: { tone: "error", label: "Error", icon: AlertOctagonIcon },
  warning: { tone: "warning", label: "Warning", icon: TriangleAlertIcon },
  info: { tone: "info", label: "Note", icon: InfoIcon },
};

export function FindingsList({
  items,
  maxVisible = 5,
  sort = true,
  severityLabels,
  label = "findings",
  loading,
  error,
  onRetry,
  emptyState,
  className,
}: {
  items: readonly Finding[];
  /** Rows shown before "Show N more". */
  maxVisible?: number;
  /** Sorts most severe first; pass false to keep the given order. */
  sort?: boolean;
  /** Replaces the badge words, e.g. `{ info: "Info" }`. */
  severityLabels?: Partial<Record<FindingSeverity, string>>;
  /** Plural noun for announcements. */
  label?: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyState?: Partial<NonNullable<ViewStateProps["emptyState"]>>;
  className?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const sorted = orderFindings(items, sort);
  const head = sorted.slice(0, maxVisible);
  const rest = sorted.slice(maxVisible);
  const summary = summarizeFindings(countBySeverity(items));

  const row = (f: Finding) => {
    const s = SEVERITY[f.severity];
    return (
      <li
        key={f.id}
        data-severity={f.severity}
        className="flex min-w-0 items-start gap-3 px-3 py-2.5"
      >
        <StatusBadge
          tone={s.tone}
          label={severityLabels?.[f.severity] ?? s.label}
          icon={s.icon}
          density="compact"
          className="mt-0.5 min-w-[5.25rem] justify-start"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium break-words">{f.message}</p>
          {f.detail ? (
            <p className="text-xs break-words text-muted-foreground">
              {f.detail}
            </p>
          ) : null}
        </div>
        {f.action ? <div className="shrink-0">{f.action}</div> : null}
      </li>
    );
  };

  return (
    <ViewState
      label={label}
      count={items.length}
      loading={loading}
      error={error}
      onRetry={onRetry}
      emptyState={{
        size: "sm",
        icon: CheckCircle2Icon,
        title: "No open issues",
        description: "Everything checked passed.",
        ...emptyState,
      }}
      className={className}
    >
      <div data-slot="findings-list" className="flex flex-col gap-2">
        <p
          aria-live="polite"
          className="text-xs text-muted-foreground tabular-nums"
        >
          {summary}
        </p>
        <ul
          aria-label={label}
          className={cn(
            "divide-y divide-edge overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]",
          )}
        >
          {head.map(row)}
        </ul>
        {rest.length > 0 ? (
          <>
            <Collapse open={expanded}>
              <ul className="divide-y divide-edge overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]">
                {rest.map(row)}
              </ul>
            </Collapse>
            <Button
              variant="ghost"
              size="sm"
              className="self-start"
              aria-expanded={expanded}
              onClick={() => setExpanded((e) => !e)}
            >
              {expanded ? "Show fewer" : `Show ${rest.length} more`}
            </Button>
          </>
        ) : null}
      </div>
    </ViewState>
  );
}
