export type StepStatus = "done" | "current" | "upcoming" | "failed";

export const PREVIEW_STEPS = ["configure", "preview", "apply"] as const;
export type PreviewApplyState =
  | "idle"
  | "previewing"
  | "previewed"
  /** A server job (e.g. a dry run) is working; shows `progress`. */
  | "running"
  | "applying"
  | "applied"
  | "failed";

const PREVIEW_AT: Record<PreviewApplyState, number> = {
  idle: 0,
  previewing: 1,
  previewed: 1,
  running: 1,
  applying: 2,
  applied: 3,
  failed: 2,
};

export function applyBlocker(
  state: PreviewApplyState,
  hasChanges = true,
): string | undefined {
  if (state === "previewed")
    return hasChanges ? undefined : "The preview found nothing to change.";
  if (state === "previewing" || state === "running" || state === "applying")
    return "Wait for the current step to finish.";
  if (state === "applied") return "This was already applied.";
  return "Preview the changes first.";
}

export function previewBlocker(
  state: PreviewApplyState,
  resettable = false,
): string | undefined {
  if (state === "previewing" || state === "running" || state === "applying")
    return "Wait for the current step to finish.";
  if (state === "applied" && !resettable) return "This was already applied.";
  return undefined;
}

export function previewApplyActions(
  state: PreviewApplyState,
  hasChanges = true,
  resettable = false,
) {
  return {
    canPreview:
      state === "idle" ||
      state === "previewed" ||
      state === "failed" ||
      (state === "applied" && resettable),
    canApply: state === "previewed" && hasChanges,
    busy: state === "previewing" || state === "running" || state === "applying",
    done: state === "applied" && !resettable,
  };
}

// Text-only summaries cannot say "nothing", so apply stays possible.
export function previewHasChanges(
  summary: readonly { value: number | string }[] | undefined,
  override?: boolean,
): boolean {
  if (override !== undefined) return override;
  const numbers = (summary ?? []).filter(
    (s): s is { value: number } => typeof s.value === "number",
  );
  return numbers.length === 0 || numbers.some((s) => s.value > 0);
}

export function previewApplySteps(state: PreviewApplyState): StepStatus[] {
  const at = PREVIEW_AT[state];
  return PREVIEW_STEPS.map((_, i) =>
    i < at
      ? "done"
      : i === at
        ? state === "failed"
          ? "failed"
          : "current"
        : "upcoming",
  );
}

export const LIFECYCLE_STAGES = [
  "proposed",
  "approved",
  "committing",
  "committed",
  "rejected",
] as const;
export type LifecycleStage = (typeof LIFECYCLE_STAGES)[number];

export function lifecycleRail(stage: LifecycleStage): LifecycleStage[] {
  return stage === "rejected"
    ? ["proposed", "rejected"]
    : ["proposed", "approved", "committing", "committed"];
}

export function lifecycleSteps(
  stage: LifecycleStage,
  failed = false,
): StepStatus[] {
  if (stage === "rejected") return ["done", "failed"];
  const at = LIFECYCLE_STAGES.indexOf(stage);
  return lifecycleRail(stage).map((_, i) => {
    if (stage === "committed") return "done";
    if (i < at) return "done";
    if (i === at) return failed ? "failed" : "current";
    return "upcoming";
  });
}

export function lifecycleActions(
  stage: LifecycleStage,
  failed = false,
  options: { canDiscard?: boolean; readOnly?: boolean } = {},
) {
  const busy = stage === "committing" && !failed;
  if (options.readOnly)
    return { canApprove: false, canCommit: false, canDiscard: false, busy };
  return {
    canApprove: stage === "proposed",
    canCommit: stage === "approved" || (stage === "committing" && failed),
    canDiscard:
      options.canDiscard ?? (stage === "proposed" || stage === "approved"),
    busy,
  };
}

export function outcomeMessage(result: OutcomeResult): string | undefined {
  if (typeof result === "string") return result;
  if (result && typeof result.description === "string")
    return result.description;
  return undefined;
}

import type { OutcomeResult } from "@/registry/bases/radix/components/outcome-flow-logic";
import type { StepRailState } from "@/registry/bases/radix/components/step-rail-logic";

const RAIL: Record<StepStatus, StepRailState> = {
  done: "done",
  current: "current",
  upcoming: "todo",
  failed: "error",
};

export function toRailState(status: StepStatus): StepRailState {
  return RAIL[status];
}

export function progressPercent(p: { done: number; total: number }): number {
  if (!(p.total > 0)) return 0;
  return Math.min(100, Math.max(0, Math.round((p.done / p.total) * 100)));
}

// After apply the summary also reads zero, so callers must not show this.
export function showNothingToChange(
  state: PreviewApplyState,
  hasSummary: boolean,
  hasChanges: boolean,
): boolean {
  return (
    hasSummary &&
    !hasChanges &&
    (state === "previewed" || state === "running" || state === "failed")
  );
}
