import type { ReasonPreset } from "@/registry/bases/radix/components/reason-presets-logic";
export type Decision = "approve" | "requestChanges" | "reject";

export type ReviewIssue = {
  id: string;
  label: string;
  detail?: string;
  /** Blocking issues disable Approve. */
  severity: "blocking" | "warning";
};

export const DECISION: Record<
  Decision,
  { label: string; pastTense: string; key: string }
> = {
  approve: { label: "Approve", pastTense: "Approved", key: "A" },
  requestChanges: {
    label: "Request changes",
    pastTense: "Changes requested",
    key: "C",
  },
  reject: { label: "Reject", pastTense: "Rejected", key: "R" },
};

export type ReviewAction<D extends string = string> = {
  id: D;
  label: string;
  variant?: "default" | "outline" | "destructive";
  /** Ask for an audit reason first. `true` = required, any length. */
  requiresReason?:
    | boolean
    | {
        minLength?: number;
        placeholder?: string;
        /** Ready-made reasons as chips above the field. */
        presets?: readonly ReasonPreset[];
        presetsLabel?: string;
      };
  /** Wording of the dialog shown before the action runs (reason or plain confirm). */
  confirm?: { title?: string; description?: string; confirmLabel?: string };
  /** Shown in the "last decision" line. Default: the label. */
  pastTense?: string;
  /** Single key that runs it while shortcuts are on. Not J or K. */
  shortcut?: string;
  /** Disabled while any blocking issue exists (Approve-style actions). */
  blockedByIssues?: boolean;
  /** Disables the action and says why (shown as text). */
  disabledReason?: string;
  /** "more" tucks the action under a "More actions" toggle. */
  group?: "primary" | "more";
};

export function defaultActions(
  requireReason: readonly Decision[] = ["reject", "requestChanges"],
): ReviewAction<Decision>[] {
  const reason = (d: Decision) =>
    requireReason.includes(d)
      ? { minLength: 5, placeholder: "What did you find?" }
      : undefined;
  return [
    {
      id: "approve",
      label: DECISION.approve.label,
      pastTense: DECISION.approve.pastTense,
      shortcut: DECISION.approve.key,
      blockedByIssues: true,
      variant: "default",
      requiresReason: reason("approve"),
    },
    {
      id: "requestChanges",
      label: DECISION.requestChanges.label,
      pastTense: DECISION.requestChanges.pastTense,
      shortcut: DECISION.requestChanges.key,
      variant: "outline",
      requiresReason: reason("requestChanges"),
    },
    {
      id: "reject",
      label: DECISION.reject.label,
      pastTense: DECISION.reject.pastTense,
      shortcut: DECISION.reject.key,
      variant: "destructive",
      requiresReason: reason("reject"),
    },
  ];
}

export function actionDialog(
  action: ReviewAction,
): "reason" | "confirm" | null {
  if (action.requiresReason) return "reason";
  return action.confirm ? "confirm" : null;
}

export function actionAvailability<D extends string>(input: {
  actions: readonly ReviewAction<D>[];
  issues: readonly ReviewIssue[];
  decided: boolean;
  busy: boolean;
}): Record<D, Availability> {
  const blocking = input.issues.filter((i) => i.severity === "blocking").length;
  const out = {} as Record<D, Availability>;
  for (const a of input.actions) {
    if (input.decided)
      out[a.id] = { enabled: false, reason: "Already decided." };
    else if (a.disabledReason)
      out[a.id] = { enabled: false, reason: a.disabledReason };
    else if (a.blockedByIssues && blocking > 0)
      out[a.id] = {
        enabled: false,
        reason: `Resolve ${blocking} blocking ${blocking === 1 ? "issue" : "issues"} first.`,
      };
    else out[a.id] = { enabled: !input.busy };
  }
  return out;
}

export function decidedLabel(
  actions: readonly ReviewAction[],
  id: string,
): string {
  const a = actions.find((x) => x.id === id);
  return a?.pastTense ?? a?.label ?? id;
}

export function shortcutMap(
  actions: readonly ReviewAction[],
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const a of actions) {
    const key = a.shortcut?.toLowerCase();
    if (key && key !== "j" && key !== "k" && !(key in map)) map[key] = a.id;
  }
  return map;
}

export type Availability = { enabled: boolean; reason?: string };

export function decisionAvailability(input: {
  issues: readonly ReviewIssue[];
  decided: boolean;
  busy: boolean;
}): Record<Decision, Availability> {
  if (input.decided)
    return {
      approve: { enabled: false, reason: "Already decided." },
      requestChanges: { enabled: false, reason: "Already decided." },
      reject: { enabled: false, reason: "Already decided." },
    };
  const blocking = input.issues.filter((i) => i.severity === "blocking").length;
  const open = !input.busy;
  return {
    approve:
      blocking > 0
        ? {
            enabled: false,
            reason: `Resolve ${blocking} blocking ${blocking === 1 ? "issue" : "issues"} first.`,
          }
        : { enabled: open },
    requestChanges: { enabled: open },
    reject: { enabled: open },
  };
}

export type ReviewKey = string;

const NAV_KEYS: Record<string, ReviewKey> = { k: "prev", j: "next" };
const DEFAULT_KEYS = shortcutMap(defaultActions());

export function reviewShortcut(
  e: {
    key: string;
    metaKey: boolean;
    ctrlKey: boolean;
    altKey: boolean;
    targetTag?: string;
    isContentEditable?: boolean;
    /** Auto-repeat of a held key: never a second decision. */
    repeat?: boolean;
  },
  keys: Record<string, string> = DEFAULT_KEYS,
): ReviewKey | null {
  if (e.metaKey || e.ctrlKey || e.altKey || e.isContentEditable) return null;
  const tag = e.targetTag?.toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") return null;
  const k = e.key.toLowerCase();
  if (NAV_KEYS[k]) return NAV_KEYS[k];
  // Holding a decision key must not decide twice.
  return e.repeat ? null : (keys[k] ?? null);
}
