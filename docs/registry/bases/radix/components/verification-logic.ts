import type { ReadinessItem } from "@/registry/bases/radix/components/readiness-checklist-logic";
import type { StatusTone } from "@/registry/bases/radix/components/status-badge";

export type VerifyState =
  | "pending"
  | "propagating"
  | "verified"
  | "failed"
  /** Switched off on purpose: not checked, nothing to remove. */
  | "disabled";

export const VERIFY: Record<VerifyState, { tone: StatusTone; label: string }> =
  {
    pending: { tone: "warning", label: "Waiting for DNS" },
    propagating: { tone: "info", label: "Propagating" },
    verified: { tone: "success", label: "Verified" },
    failed: { tone: "error", label: "Not verified" },
    disabled: { tone: "neutral", label: "Disabled" },
  };

export function isActionable(state: VerifyState): boolean {
  return state !== "disabled";
}

export function nextStepHint(state: VerifyState, hasRecords: boolean): string {
  if (state === "disabled")
    return "This domain is switched off. Visitors cannot reach the site through it.";
  if (!hasRecords) return "Records appear here once the domain is added.";
  switch (state) {
    case "pending":
      return "Add these records at your DNS provider, then check again.";
    case "propagating":
      return "Records found. DNS changes can take up to 48 hours to spread; check again later.";
    case "failed":
      return "We could not match the records. Compare each value exactly, then check again.";
    case "verified":
      return "Domain verified. Nothing more to do.";
  }
}

export function stepsToChecklist(
  steps: readonly { id: string; label: string; done: boolean }[],
): ReadinessItem[] {
  return steps.map((s) => ({
    id: s.id,
    label: s.label,
    state: s.done ? "done" : "pending",
  }));
}
