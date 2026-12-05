import type { StripColumns } from "@/registry/bases/radix/components/stat-tile";
import type { StatusTone } from "@/registry/bases/radix/components/status-badge";

export type PlanState =
  | "idle"
  | "calculating"
  | "ready"
  | "stale"
  | "committing"
  | "committed"
  | "discarded";

export type PlanItem = { id: string; label: string; detail?: string };
export type PlanGroup = {
  id: string;
  label: string;
  tone: StatusTone;
  items: readonly PlanItem[];
  /** Counts toward "will be applied". Skipped / error groups leave this off. */
  applies?: boolean;
};

export const PLAN_STATE: Record<
  PlanState,
  { label: string; tone: StatusTone; busy: boolean }
> = {
  idle: { label: "Not calculated", tone: "neutral", busy: false },
  calculating: { label: "Calculating", tone: "info", busy: true },
  ready: { label: "Ready to apply", tone: "success", busy: false },
  stale: { label: "Out of date", tone: "warning", busy: false },
  committing: { label: "Applying", tone: "info", busy: true },
  committed: { label: "Applied", tone: "success", busy: false },
  discarded: { label: "Discarded", tone: "neutral", busy: false },
};

export function applyCount(groups: readonly PlanGroup[]): number {
  return groups.reduce((n, g) => (g.applies ? n + g.items.length : n), 0);
}

export function commitBlocker(
  state: PlanState,
  groups: readonly PlanGroup[],
): string | undefined {
  if (state === "ready")
    return applyCount(groups) > 0
      ? undefined
      : "This plan has no changes to apply.";
  if (state === "stale")
    return "The plan is out of date. Recalculate it first.";
  if (state === "committed") return "This plan was already applied.";
  if (state === "discarded")
    return "This plan was discarded. Recalculate it first.";
  return "Wait for the plan to finish calculating.";
}

export function planActions(state: PlanState, groups: readonly PlanGroup[]) {
  const hasChanges = applyCount(groups) > 0;
  return {
    canCommit: state === "ready" && hasChanges,
    canDiscard: state === "ready" || state === "stale",
    canRecalculate:
      state === "idle" ||
      state === "ready" ||
      state === "stale" ||
      state === "committed" ||
      state === "discarded",
    hasChanges,
  };
}

export function visibleItems<T>(
  items: readonly T[],
  expanded: boolean,
  limit = 5,
): { shown: readonly T[]; hidden: number } {
  if (expanded || items.length <= limit) return { shown: items, hidden: 0 };
  return { shown: items.slice(0, limit), hidden: items.length - limit };
}

export function summaryColumns(count: number): {
  columns: StripColumns;
  className?: string;
} {
  if (count <= 1) return { columns: 3, className: "@3xl/strip:grid-cols-1" };
  if (count === 2) return { columns: 3, className: "@3xl/strip:grid-cols-2" };
  return { columns: Math.min(count, 6) as StripColumns };
}
