"use client";

import { RefreshCwIcon } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";

import type { OutcomeResult } from "@/registry/bases/radix/components/outcome-flow-logic";

import { Callout } from "@/registry/bases/radix/components/callout";
import {
  commitBlocker,
  PLAN_STATE,
  planActions,
  type PlanGroup,
  type PlanState,
  summaryColumns,
  visibleItems,
} from "@/registry/bases/radix/components/change-plan-review-logic";
import { ConfirmDialog } from "@/registry/bases/radix/components/confirm-dialog";
import { CopyButton } from "@/registry/bases/radix/components/copy-button";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import {
  StatStrip,
  StatTile,
} from "@/registry/bases/radix/components/stat-tile";
import {
  StatusBadge,
  type StatusTone,
} from "@/registry/bases/radix/components/status-badge";
import { ViewSkeleton } from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type {
  PlanGroup,
  PlanItem,
  PlanState,
} from "@/registry/bases/radix/components/change-plan-review-logic";

function GroupList({ group }: { group: PlanGroup }) {
  const [expanded, setExpanded] = useState(false);
  const { shown, hidden } = visibleItems(group.items, expanded);
  return (
    <section data-slot="plan-group" className="grid gap-1.5">
      <h3 className="flex items-center gap-2 text-sm font-medium">
        <StatusBadge tone={group.tone} label={group.label} density="compact" />
        <span className="text-xs text-muted-foreground tabular-nums">
          {group.items.length}
        </span>
      </h3>
      {group.items.length === 0 ? (
        <p className="text-xs text-muted-foreground">None.</p>
      ) : (
        <ul className="divide-y divide-edge overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]">
          {shown.map((item) => (
            <li
              key={item.id}
              className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 px-3 py-2 text-sm"
            >
              <span className="min-w-0 truncate font-medium">{item.label}</span>
              {item.detail ? (
                <span className="min-w-0 text-xs text-muted-foreground">
                  {item.detail}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {hidden > 0 || expanded ? (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          className="justify-self-start"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Show fewer" : `Show ${hidden} more`}
        </Button>
      ) : null}
    </section>
  );
}

function PlanBody({
  state,
  groups,
  onRecalculate,
  calculateLabel,
  emptyTitle,
  children,
}: {
  state: PlanState;
  groups: readonly PlanGroup[];
  onRecalculate?: () => void;
  calculateLabel: string;
  emptyTitle: string;
  children: ReactNode;
}) {
  if (state === "calculating") return <ViewSkeleton variant="list" rows={3} />;
  if (state === "idle")
    return (
      <EmptyState
        title="No plan yet"
        description="Calculate a plan to preview what will change before anything is saved."
        actions={
          onRecalculate ? (
            <Button size="sm" onClick={onRecalculate}>
              {calculateLabel}
            </Button>
          ) : undefined
        }
      />
    );
  if (!planActions(state, groups).hasChanges && state !== "committed")
    return (
      <EmptyState
        tone="info"
        title={emptyTitle}
        description="The current inputs already match, so there is nothing to apply."
      />
    );
  return children;
}

export function ChangePlanReview({
  title,
  description,
  state,
  summary,
  groups,
  warnings,
  seed,
  commitLabel,
  recalculateLabel = "Recalculate",
  emptyTitle = "Nothing to change",
  confirm,
  onCommit,
  onDiscard,
  onRecalculate,
  className,
}: {
  title: string;
  description?: string;
  state: PlanState;
  summary: readonly {
    label: string;
    value: number | string;
    tone?: StatusTone;
  }[];
  groups: readonly PlanGroup[];
  warnings?: readonly { title: string; description: ReactNode }[];
  /** Reproducibility seed shown with a copy button (e.g. a group draw). */
  seed?: string;
  commitLabel: string;
  recalculateLabel?: string;
  emptyTitle?: string;
  /** Ask before applying. `phrase` makes the user type it (destructive plans). */
  confirm?: {
    title: string;
    description?: ReactNode;
    phrase?: string;
    /** Title of the success screen. Default "Done". */
    successTitle?: string;
    /** While it applies: the button's label and a line on what is happening. */
    pending?: { label: string; note?: ReactNode };
  };
  /** With `confirm`, a string or `{ title, description }` is shown on the success screen. */
  onCommit(): OutcomeResult | Promise<OutcomeResult>;
  onDiscard(): void;
  onRecalculate?: () => void;
  className?: string;
}) {
  const [asking, setAsking] = useState(false);
  const [applying, setApplying] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const meta = PLAN_STATE[state];
  const actions = planActions(state, groups);
  const committing = state === "committing";
  // A new plan state (recalculated, discarded) retires the old failure.
  useEffect(() => setFailure(null), [state]);

  const commit = async () => {
    if (confirm) return setAsking(true);
    if (applying) return;
    setApplying(true);
    setFailure(null);
    try {
      await onCommit();
    } catch (error) {
      setFailure(
        error instanceof Error ? error.message : "Could not apply the plan.",
      );
    } finally {
      setApplying(false);
    }
  };

  return (
    <>
      <SectionCard
        data-slot="change-plan-review"
        data-state={state}
        aria-busy={meta.busy || undefined}
        className={className}
        title={title}
        description={description}
        actions={<StatusBadge tone={meta.tone} label={meta.label} />}
        bodyClassName="grid gap-4 p-4"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
              {seed ? (
                <>
                  <span>Seed</span>
                  <CopyButton
                    value={seed}
                    label="Copy seed"
                    variant="inline"
                    display={seed}
                  />
                </>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {onRecalculate && actions.canRecalculate && state !== "idle" ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setFailure(null);
                    onRecalculate();
                  }}
                >
                  <RefreshCwIcon aria-hidden />
                  {recalculateLabel}
                </Button>
              ) : null}
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!actions.canDiscard}
                onClick={() => {
                  setFailure(null);
                  onDiscard();
                }}
              >
                Discard plan
              </Button>
              <LoadingButton
                size="sm"
                loading={committing || applying}
                loadingText="Applying"
                reason={commitBlocker(state, groups)}
                disabled={applying}
                onClick={commit}
              >
                {commitLabel}
              </LoadingButton>
            </div>
          </div>
        }
      >
        <div aria-live="polite" className="sr-only">
          {meta.label}
        </div>
        {failure ? (
          <Callout tone="error" title="Plan not applied">
            {failure}
          </Callout>
        ) : null}
        {state === "stale" ? (
          <Callout
            tone="warning"
            title="Inputs changed since this plan was calculated"
            action={
              onRecalculate ? (
                <Button size="sm" variant="outline" onClick={onRecalculate}>
                  {recalculateLabel}
                </Button>
              ) : undefined
            }
          >
            Applying is disabled until the plan is recalculated.
          </Callout>
        ) : null}
        {state === "committed" ? (
          <Callout tone="success" title="Plan applied">
            The changes below were saved.
          </Callout>
        ) : null}
        {state === "discarded" ? (
          <Callout tone="info" title="Plan discarded">
            Nothing was saved. Recalculate to preview again.
          </Callout>
        ) : null}
        <PlanBody
          state={state}
          groups={groups}
          onRecalculate={onRecalculate}
          calculateLabel="Calculate plan"
          emptyTitle={emptyTitle}
        >
          <div className={cn("grid gap-4", state === "stale" && "opacity-60")}>
            <StatStrip {...summaryColumns(summary.length)}>
              {summary.map((s) => (
                <StatTile
                  key={s.label}
                  variant="strip"
                  label={s.label}
                  value={s.value}
                  tone={s.tone}
                />
              ))}
            </StatStrip>
            {warnings?.map((w) => (
              <Callout key={w.title} tone="warning" title={w.title}>
                {w.description}
              </Callout>
            ))}
            {groups.map((g) => (
              <GroupList key={g.id} group={g} />
            ))}
          </div>
        </PlanBody>
      </SectionCard>
      {confirm ? (
        <ConfirmDialog
          open={asking}
          onOpenChange={setAsking}
          title={confirm.title}
          description={confirm.description}
          confirmLabel={commitLabel}
          confirmPhrase={confirm.phrase}
          destructive={Boolean(confirm.phrase)}
          successTitle={confirm.successTitle}
          pendingLabel={confirm.pending?.label}
          pendingNote={confirm.pending?.note}
          onConfirm={onCommit}
        />
      ) : null}
    </>
  );
}
