"use client";

import { type ReactNode, useState } from "react";

import type { OutcomeResult } from "@/registry/bases/radix/components/outcome-flow-logic";

import { Callout } from "@/registry/bases/radix/components/callout";
import { ConfirmDialog } from "@/registry/bases/radix/components/confirm-dialog";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import {
  lifecycleActions,
  lifecycleRail,
  type LifecycleStage,
  lifecycleSteps,
  outcomeMessage,
  toRailState,
} from "@/registry/bases/radix/components/proposal-lifecycle-logic";
import {
  ReasonedActionDialog,
  type ReasonSpec,
} from "@/registry/bases/radix/components/reasoned-action-dialog";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { StepRail } from "@/registry/bases/radix/components/step-rail";
import { useInlineSave } from "@/registry/bases/radix/components/use-inline-save";
import { Button } from "@/registry/bases/radix/ui/button";

const STAGE_LABEL: Record<LifecycleStage, string> = {
  proposed: "Proposed",
  approved: "Approved",
  committing: "Committing",
  committed: "Committed",
  rejected: "Rejected",
};

export type LifecycleCopy = {
  title?: string;
  description?: ReactNode;
  confirmLabel?: string;
  successTitle?: string;
  successDescription?: string;
};

export function ProposalLifecyclePanel({
  title,
  description,
  stage,
  failed = false,
  error,
  meta,
  readOnly = false,
  canDiscard,
  stageLabels,
  stageActions,
  onApprove,
  onCommit,
  onDiscard,
  approveLabel = "Approve",
  commitLabel = "Commit",
  discardLabel = "Discard",
  approveReason,
  discardReason,
  commitCopy,
  discardCopy,
  children,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  stage: LifecycleStage;
  /** The commit failed; `error` says why. */
  failed?: boolean;
  error?: string | null;
  /** Who/when per stage, e.g. { label: "Proposed by", value: "A. Reviewer" }. */
  meta?: readonly { label: string; value: ReactNode }[];
  /** Hide every action (viewer without permission, or a historical record). */
  readOnly?: boolean;
  /** Overrides which stages allow Discard. Default: proposed and approved. */
  canDiscard?: boolean;
  /** Rail wording per stage, to match the caller's vocabulary. */
  stageLabels?: Partial<Record<LifecycleStage, string>>;
  /** Extra footer content shown only at that stage (hidden when `readOnly`). */
  stageActions?: Partial<Record<LifecycleStage, ReactNode>>;
  /** Receives the reason when `approveReason` is set. A string result is shown under the rail. */
  onApprove(reason?: string): OutcomeResult | Promise<OutcomeResult>;
  onCommit(): OutcomeResult | Promise<OutcomeResult>;
  /** Receives the reason when `discardReason` is set. */
  onDiscard(reason?: string): OutcomeResult | Promise<OutcomeResult>;
  approveLabel?: string;
  commitLabel?: string;
  discardLabel?: string;
  /** Opt in: Approve opens a reasoned dialog and passes the reason on. */
  approveReason?: ReasonSpec;
  /** Opt in: Discard asks for a reason as well as confirming. */
  discardReason?: ReasonSpec;
  commitCopy?: LifecycleCopy;
  discardCopy?: LifecycleCopy;
  children?: ReactNode;
  className?: string;
}) {
  const [ask, setAsk] = useState<"approve" | "commit" | "discard" | null>(null);
  const [note, setNote] = useState<string | null>(null);
  // Approve runs without a dialog on purpose: it only moves the proposal's status and applies
  // nothing, and Commit (the step that changes data) always confirms. Pages where approving is
  // itself consequential should pass `approveReason`, which asks first.
  const approve = useInlineSave(async () => {
    setNote(outcomeMessage(await onApprove()) ?? null);
  });
  const a = lifecycleActions(stage, failed, { canDiscard, readOnly });
  const statuses = lifecycleSteps(stage, failed);
  const label = (id: LifecycleStage) => stageLabels?.[id] ?? STAGE_LABEL[id];
  const steps = lifecycleRail(stage).map((id, i) => ({
    id,
    label: label(id),
    state: toRailState(statuses[i] ?? "upcoming"),
  }));
  const current =
    steps.find((s) => s.state === "current" || s.state === "error")?.id ??
    "committed";
  const extra = readOnly ? null : stageActions?.[stage];
  const showFooter = a.canApprove || a.canCommit || a.canDiscard || extra;

  return (
    <>
      <SectionCard
        data-slot="proposal-lifecycle-panel"
        data-stage={stage}
        aria-busy={a.busy || approve.saving || undefined}
        title={title}
        description={description}
        className={className}
        bodyClassName="grid gap-4 p-4"
        footer={
          showFooter ? (
            <div className="flex flex-wrap items-center justify-end gap-2">
              {extra}
              {a.canDiscard ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setAsk("discard")}
                >
                  {discardLabel}
                </Button>
              ) : null}
              {a.canApprove ? (
                <LoadingButton
                  type="button"
                  size="sm"
                  loading={approve.saving}
                  onClick={() =>
                    approveReason ? setAsk("approve") : void approve.submit()
                  }
                >
                  {approveLabel}
                </LoadingButton>
              ) : null}
              {a.canCommit ? (
                <LoadingButton
                  type="button"
                  size="sm"
                  onClick={() => setAsk("commit")}
                >
                  {failed ? "Retry commit" : commitLabel}
                </LoadingButton>
              ) : null}
            </div>
          ) : undefined
        }
      >
        <StepRail steps={steps} current={current} label="Proposal stage" />
        <output aria-live="polite" className="sr-only">
          {label(stage)}
        </output>
        {failed && error ? (
          <Callout tone="error" title="Commit failed">
            {error}
          </Callout>
        ) : null}
        {approve.error ? (
          <Callout tone="error" title="Could not approve">
            {approve.error}
          </Callout>
        ) : null}
        {note && stage !== "proposed" ? (
          <Callout tone="success" dismissible onDismiss={() => setNote(null)}>
            {note}
          </Callout>
        ) : null}
        {meta && meta.length > 0 ? (
          <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
            {meta.map((m) => (
              <div key={m.label} className="flex min-w-0 gap-2">
                <dt className="shrink-0 text-muted-foreground">{m.label}</dt>
                <dd className="min-w-0 truncate">{m.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {children}
      </SectionCard>
      {approveReason ? (
        <ReasonedActionDialog
          open={ask === "approve"}
          onOpenChange={(o) => !o && setAsk(null)}
          title={`${approveLabel} this proposal?`}
          description="The reason is saved with the decision."
          confirmLabel={approveLabel}
          reason={approveReason}
          successTitle="Approved"
          onConfirm={({ reason }) => onApprove(reason)}
        />
      ) : null}
      <ConfirmDialog
        open={ask === "commit"}
        onOpenChange={(o) => !o && setAsk(null)}
        title={commitCopy?.title ?? "Commit this proposal?"}
        description={
          commitCopy?.description ?? "The approved changes are applied now."
        }
        confirmLabel={commitCopy?.confirmLabel ?? commitLabel}
        successTitle={commitCopy?.successTitle ?? "Committed"}
        successDescription={commitCopy?.successDescription}
        onConfirm={onCommit}
      />
      {discardReason ? (
        <ReasonedActionDialog
          open={ask === "discard"}
          onOpenChange={(o) => !o && setAsk(null)}
          destructive
          title={discardCopy?.title ?? "Discard this proposal?"}
          description={discardCopy?.description ?? "It will not be applied."}
          confirmLabel={discardCopy?.confirmLabel ?? discardLabel}
          reason={discardReason}
          successTitle={discardCopy?.successTitle ?? "Proposal discarded"}
          successDescription={discardCopy?.successDescription}
          onConfirm={({ reason }) => onDiscard(reason)}
        />
      ) : (
        <ConfirmDialog
          open={ask === "discard"}
          onOpenChange={(o) => !o && setAsk(null)}
          destructive
          title={discardCopy?.title ?? "Discard this proposal?"}
          description={discardCopy?.description ?? "It will not be applied."}
          confirmLabel={discardCopy?.confirmLabel ?? discardLabel}
          successTitle={discardCopy?.successTitle ?? "Proposal discarded"}
          successDescription={discardCopy?.successDescription}
          onConfirm={() => onDiscard()}
        />
      )}
    </>
  );
}
