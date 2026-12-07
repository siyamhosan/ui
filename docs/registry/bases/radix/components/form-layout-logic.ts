import type { SaveIssue } from "@/registry/bases/radix/components/error-summary-logic";

import { leaveDecision as baseLeaveDecision } from "@/registry/bases/radix/components/leave-guard-logic";

export type FormWidth = "narrow" | "form";

export type FormView =
  | "form"
  | "skeleton"
  | "error"
  | "forbidden"
  | "feature-off"
  | "not-found"
  | "empty";

export type FormStateKind = "ready" | "loading" | FormView;

export type StickyActionsMode = "auto" | "always" | "never";

export function resolveFormState(
  state: { kind: FormStateKind } | undefined,
  opts: { pending?: boolean; resultSuccess?: boolean } = {},
): { view: FormView; showActions: boolean; busy: boolean } {
  const kind = state?.kind ?? "ready";
  const view: FormView =
    kind === "ready" ? "form" : kind === "loading" ? "skeleton" : kind;
  return {
    view,
    showActions: view === "form" && !opts.resultSuccess,
    busy: view === "skeleton" || (view === "form" && Boolean(opts.pending)),
  };
}

export function numberSections(
  sections: readonly { number?: number | "auto" }[],
): (number | null)[] {
  if (!sections.some((s) => s.number !== undefined)) {
    return sections.map(() => null);
  }
  let last = 0;
  return sections.map((s) => {
    if (s.number === undefined) return null;
    last = s.number === "auto" ? last + 1 : s.number;
    return last;
  });
}

export function stickyMode(
  mode: StickyActionsMode,
  opts: { isPhone: boolean; formTall: boolean; resultShown: boolean },
): "inline" | "sticky" {
  if (opts.resultShown || mode === "never") return "inline";
  if (mode === "always") return "sticky";
  return opts.isPhone || opts.formTall ? "sticky" : "inline";
}

export function columnWidthKey(width: string | undefined): FormWidth {
  return width === "form" ? "form" : "narrow";
}

export function leaveDecision(
  dirty: boolean,
  submitted: boolean,
): "proceed" | "ask" {
  return baseLeaveDecision(dirty && !submitted);
}

export function submitDisabledReason(opts: {
  pending?: boolean;
  issues?: readonly SaveIssue[];
  dirty?: boolean;
  requireDirty?: boolean;
}): string | null {
  if (opts.pending) return "Saving is in progress.";
  const count = opts.issues?.length ?? 0;
  if (count > 0) {
    return `Fix ${count} ${count === 1 ? "problem" : "problems"} first.`;
  }
  if (opts.requireDirty && !opts.dirty) return "Make a change to continue.";
  return null;
}
