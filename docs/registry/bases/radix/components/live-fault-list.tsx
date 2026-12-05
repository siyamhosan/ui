"use client";

import { CheckCircle2Icon, XIcon } from "lucide-react";

import { IconButton } from "@/registry/bases/radix/components/icon-button";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { RelativeTime } from "@/registry/bases/radix/components/relative-time";
import {
  StatusBadge,
  type StatusTone,
} from "@/registry/bases/radix/components/status-badge";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type FaultSeverity = "error" | "warning" | "info";

/** What a fault action does: run `onSelect` (button), go to `href` (link), or show advice as `text`; only buttons honour `loading`. */
export type FaultAction = {
  id: string;
  label: string;
  onSelect?: () => void;
  /** Renders a link instead of a button. */
  href?: string;
  /** Renders plain advice text instead of a control (`label` names it for tests). */
  text?: string;
  loading?: boolean;
  disabledReason?: string;
};

/** Which control a fault action renders. */
export function faultActionKind(a: FaultAction): "text" | "link" | "button" {
  if (a.text !== undefined) return "text";
  if (a.href !== undefined && !a.disabledReason) return "link";
  return "button";
}

/** Faults that belong to one person, for a tile that shows only its own. */
export function faultsForPerson(
  faults: readonly Fault[],
  personId: string,
): Fault[] {
  return faults.filter((f) => f.personId === personId);
}

export type Fault = {
  id: string;
  severity: FaultSeverity;
  label: string;
  detail?: string;
  /** When it started, ISO. */
  since?: string;
  /** Who it is about, so a list can be filtered per person (`faultsForPerson`). */
  personId?: string;
  actions?: readonly FaultAction[];
};

const SEV: Record<
  FaultSeverity,
  { tone: StatusTone; label: string; rank: number }
> = {
  error: { tone: "error", label: "Error", rank: 0 },
  warning: { tone: "warning", label: "Warning", rank: 1 },
  info: { tone: "info", label: "Info", rank: 2 },
};

function FaultActionView({
  action: a,
  compact,
}: {
  action: FaultAction;
  compact?: boolean;
}) {
  const kind = faultActionKind(a);
  const size = compact ? "xs" : "sm";
  if (kind === "text")
    return (
      <span
        className={cn(
          "text-xs text-muted-foreground",
          compact ? "basis-full text-pretty" : "max-w-56",
        )}
      >
        {a.text}
      </span>
    );
  if (kind === "link")
    return (
      <Button asChild size={size} variant="outline">
        <a href={a.href}>{a.label}</a>
      </Button>
    );
  return (
    <LoadingButton
      size={size}
      variant="outline"
      loading={a.loading}
      reason={a.disabledReason}
      onClick={a.onSelect}
    >
      {a.label}
    </LoadingButton>
  );
}

export function LiveFaultList({
  faults,
  loading,
  error,
  onRetry,
  onDismiss,
  now,
  emptyTitle = "All clear",
  emptyDescription = "Nothing needs attention right now.",
  density = "default",
  className,
}: {
  faults: readonly Fault[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onDismiss?: (id: string) => void;
  /** Stable clock for demos and tests. */
  now?: Date;
  emptyTitle?: string;
  emptyDescription?: string;
  /** `compact` stacks each fault for a narrow rail: severity, name and dismiss on one line, details under it, and actions wrap with advice text across the full width. */
  density?: "default" | "compact";
  className?: string;
}) {
  const compact = density === "compact";
  const sorted = [...faults].sort(
    (a, b) => SEV[a.severity].rank - SEV[b.severity].rank,
  );
  return (
    <ViewState
      label="faults"
      count={sorted.length}
      loading={loading}
      error={error}
      onRetry={onRetry}
      skeleton="list"
      skeletonRows={2}
      emptyState={{
        title: emptyTitle,
        description: emptyDescription,
        icon: CheckCircle2Icon,
      }}
      className={className}
    >
      <ul
        data-slot="live-fault-list"
        aria-label="Active faults"
        className="divide-y divide-edge overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]"
      >
        {sorted.map((f) =>
          compact ? (
            <li
              key={f.id}
              data-severity={f.severity}
              data-person-id={f.personId}
              className="grid min-w-0 gap-1.5 px-3 py-2.5"
            >
              <div className="flex min-w-0 items-start gap-2">
                <StatusBadge
                  tone={SEV[f.severity].tone}
                  label={SEV[f.severity].label}
                  density="compact"
                  className="mt-px shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-pretty">{f.label}</p>
                  {f.detail || f.since ? (
                    <p className="text-xs text-pretty text-muted-foreground">
                      {f.detail}
                      {f.detail && f.since ? " · " : ""}
                      {f.since ? (
                        <>
                          since <RelativeTime value={f.since} now={now} />
                        </>
                      ) : null}
                    </p>
                  ) : null}
                </div>
                {onDismiss ? (
                  <IconButton
                    size="xs"
                    tooltip
                    aria-label={`Dismiss ${f.label}`}
                    icon={<XIcon />}
                    onClick={() => onDismiss(f.id)}
                    className="-mt-0.5 shrink-0"
                  />
                ) : null}
              </div>
              {f.actions?.length ? (
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  {f.actions.map((a) => (
                    <FaultActionView key={a.id} action={a} compact />
                  ))}
                </div>
              ) : null}
            </li>
          ) : (
            <li
              key={f.id}
              data-severity={f.severity}
              data-person-id={f.personId}
              className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3.5 py-2.5"
            >
              <span className="w-20 shrink-0">
                <StatusBadge
                  tone={SEV[f.severity].tone}
                  label={SEV[f.severity].label}
                />
              </span>
              <div className="min-w-0 flex-1 basis-48">
                <p className="truncate text-sm font-medium">{f.label}</p>
                {f.detail || f.since ? (
                  <p className="truncate text-xs text-muted-foreground">
                    {f.detail}
                    {f.detail && f.since ? " · " : ""}
                    {f.since ? (
                      <>
                        since <RelativeTime value={f.since} now={now} />
                      </>
                    ) : null}
                  </p>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {f.actions?.map((a) => (
                  <FaultActionView key={a.id} action={a} />
                ))}
                {onDismiss ? (
                  <IconButton
                    size="xs"
                    tooltip
                    aria-label={`Dismiss ${f.label}`}
                    icon={<XIcon />}
                    onClick={() => onDismiss(f.id)}
                  />
                ) : null}
              </div>
            </li>
          ),
        )}
      </ul>
    </ViewState>
  );
}
