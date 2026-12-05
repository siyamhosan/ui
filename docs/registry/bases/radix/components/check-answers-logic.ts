export type CheckIssue = {
  id: string;
  /** block: the outcome button stays off. warn: shown, never blocks. */
  level: "block" | "warn";
  message: string;
  /** What was checked, e.g. "Phases": names the field in the "what to fix" line. */
  detail?: string;
  /** The control that settles it, when it is on this page. */
  focusId?: string;
};

export type CheckSummary = {
  canSubmit: boolean;
  blocking: number;
  warnings: number;
  /** Why the outcome button is off, in plain words. */
  reason: string | undefined;
};

export function checkSummary(issues: readonly CheckIssue[]): CheckSummary {
  const blocking = issues.filter((i) => i.level === "block").length;
  const warnings = issues.length - blocking;
  return {
    canSubmit: blocking === 0,
    blocking,
    warnings,
    reason:
      blocking === 0
        ? undefined
        : `Fix ${blocking} ${blocking === 1 ? "thing" : "things"} first.`,
  };
}
