"use client";

import { type ReactNode, useState } from "react";

import type { OutcomeResult } from "@/registry/bases/radix/components/outcome-flow-logic";
import type { StatusTone } from "@/registry/bases/radix/components/status-badge";

import { Callout } from "@/registry/bases/radix/components/callout";
import { ConfirmDialog } from "@/registry/bases/radix/components/confirm-dialog";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { ProgressBar } from "@/registry/bases/radix/components/progress-bar";
import {
  applyBlocker,
  PREVIEW_STEPS,
  previewApplyActions,
  type PreviewApplyState,
  previewApplySteps,
  previewBlocker,
  previewHasChanges,
  progressPercent,
  showNothingToChange,
  toRailState,
} from "@/registry/bases/radix/components/proposal-lifecycle-logic";
import {
  ReasonedActionDialog,
  type ReasonSpec,
} from "@/registry/bases/radix/components/reasoned-action-dialog";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import {
  StatStrip,
  StatTile,
} from "@/registry/bases/radix/components/stat-tile";
import { StepRail } from "@/registry/bases/radix/components/step-rail";
import { ViewSkeleton } from "@/registry/bases/radix/components/view-state";

const STEP_LABEL: Record<(typeof PREVIEW_STEPS)[number], string> = {
  configure: "Configure",
  preview: "Preview",
  apply: "Apply",
};

export function PreviewApplyPanel({
  title,
  description,
  controls,
  state,
  onPreview,
  onApply,
  summary,
  hasChanges: hasChangesProp,
  warnings,
  preview,
  error,
  progress,
  progressText,
  statusBadge,
  secondaryActions,
  reason,
  resettable = false,
  previewLabel = "Preview changes",
  applyLabel = "Apply",
  confirmTitle = "Apply these changes?",
  confirmDescription = "This commits the previewed changes.",
  appliedMessage = "The changes were applied.",
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  /** Inputs that define the change (fields, selects). */
  controls: ReactNode;
  state: PreviewApplyState;
  onPreview(): void;
  /** May return a message for the success screen or throw for the failure screen; receives the audit reason when `reason` is set. */
  onApply(reason?: string): OutcomeResult | Promise<OutcomeResult>;
  summary?: readonly {
    label: string;
    value: number | string;
    tone?: StatusTone;
  }[];
  /** Whether the preview has anything to apply; defaults to a numeric summary value above zero. */
  hasChanges?: boolean;
  warnings?: readonly string[];
  /** Work done so far while `state` is "running" or "applying". */
  progress?: { done: number; total: number };
  /** The line under the bar, e.g. how many are done and the time left. */
  progressText?: ReactNode;
  /** Next to the title, e.g. a StatusBadge for the server job. */
  statusBadge?: ReactNode;
  /** Extra footer buttons, e.g. "Download CSV". */
  secondaryActions?: ReactNode;
  /** Ask for an audit reason before applying; it is passed to `onApply`. */
  reason?: ReasonSpec;
  /** After "applied", allow previewing again instead of ending. */
  resettable?: boolean;
  /** The previewed rows, shown from `previewed` onward. */
  preview?: ReactNode;
  /** Failure message while `state` is "failed". */
  error?: string | null;
  previewLabel?: string;
  applyLabel?: string;
  confirmTitle?: string;
  confirmDescription?: ReactNode;
  appliedMessage?: string;
  className?: string;
}) {
  const [asking, setAsking] = useState(false);
  const hasChanges = previewHasChanges(summary, hasChangesProp);
  const a = previewApplyActions(state, hasChanges, resettable);
  const steps = PREVIEW_STEPS.map((id, i) => ({
    id,
    label: STEP_LABEL[id],
    state: toRailState(previewApplySteps(state)[i] ?? "upcoming"),
  }));
  // The bar for a server job; while applying it also shows in the confirm
  // dialog, which stays open until the apply ends.
  const progressBlock =
    state === "running" || state === "applying" ? (
      <div aria-live="polite" className="grid min-w-0 gap-1">
        <ProgressBar
          label={state === "running" ? "Preview progress" : "Apply progress"}
          value={progress ? progressPercent(progress) : undefined}
          tone="info"
        />
        {progressText || progress ? (
          <p className="text-xs text-muted-foreground tabular-nums">
            {progressText ??
              (progress
                ? `${progress.done.toLocaleString()} of ${progress.total.toLocaleString()}`
                : null)}
          </p>
        ) : null}
      </div>
    ) : null;
  const showPreview =
    state === "previewed" ||
    state === "running" ||
    state === "applying" ||
    state === "failed" ||
    state === "applied";

  return (
    <>
      <SectionCard
        data-slot="preview-apply-panel"
        data-state={state}
        aria-busy={a.busy || undefined}
        title={title}
        description={description}
        actions={statusBadge}
        className={className}
        bodyClassName="grid gap-4 p-4"
        footer={
          <div className="flex flex-wrap items-center justify-end gap-2">
            {secondaryActions}
            <LoadingButton
              type="button"
              variant="outline"
              size="sm"
              loading={state === "previewing" || state === "running"}
              reason={previewBlocker(state, resettable)}
              onClick={onPreview}
            >
              {state === "previewed" ? "Refresh preview" : previewLabel}
            </LoadingButton>
            <LoadingButton
              type="button"
              size="sm"
              loading={state === "applying"}
              reason={applyBlocker(state, hasChanges)}
              onClick={() => setAsking(true)}
            >
              {applyLabel}
            </LoadingButton>
          </div>
        }
      >
        <StepRail
          steps={steps}
          current={
            steps.find((s) => s.state === "current" || s.state === "error")
              ?.id ?? "apply"
          }
          label={`${typeof title === "string" ? title : "Change"} progress`}
          compact
        />
        <fieldset
          disabled={a.busy || a.done}
          className="grid min-w-0 gap-3 border-0 p-0"
        >
          {controls}
        </fieldset>
        <div aria-live="polite" className="grid min-w-0 gap-3">
          {/* Not twice: while the dialog is open it shows the bar. */}
          {state === "applying" && asking ? null : progressBlock}
          {state === "previewing" ? (
            <ViewSkeleton variant="list" rows={3} />
          ) : null}
          {state === "failed" && error ? (
            <Callout tone="error" title="Could not apply">
              {error}
            </Callout>
          ) : null}
          {state === "applied" ? (
            <Callout tone="success" title="Applied">
              {appliedMessage}
            </Callout>
          ) : null}
          {showPreview && summary ? (
            <StatStrip>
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
          ) : null}
          {showPreview
            ? warnings?.map((w, i) => (
                // Warning strings can repeat, so the index keeps keys unique.
                <Callout key={`${i}-${w}`} tone="warning">
                  {w}
                </Callout>
              ))
            : null}
          {showNothingToChange(state, Boolean(summary), hasChanges) ? (
            <EmptyState
              tone="info"
              title="Nothing to change"
              description="The current inputs already match."
            />
          ) : showPreview ? (
            preview
          ) : null}
          {state === "idle" ? (
            <p className="text-xs text-muted-foreground">
              Set the inputs above, then preview. Nothing is saved until you
              apply.
            </p>
          ) : null}
        </div>
      </SectionCard>
      {reason ? (
        <ReasonedActionDialog
          open={asking}
          onOpenChange={setAsking}
          title={confirmTitle}
          description={confirmDescription}
          confirmLabel={applyLabel}
          reason={reason}
          successTitle="Applied"
          successDescription={appliedMessage}
          onConfirm={({ reason: text }) => onApply(text)}
        >
          {state === "applying" ? progressBlock : null}
        </ReasonedActionDialog>
      ) : (
        <ConfirmDialog
          open={asking}
          onOpenChange={setAsking}
          title={confirmTitle}
          description={confirmDescription}
          confirmLabel={applyLabel}
          successTitle="Applied"
          successDescription={appliedMessage}
          onConfirm={() => onApply()}
        >
          {state === "applying" ? progressBlock : null}
        </ConfirmDialog>
      )}
    </>
  );
}
