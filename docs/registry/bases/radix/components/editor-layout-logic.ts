export type AsidePlacement = "before" | "after" | "hidden";

export type EditorSection = {
  id: string;
  label: string;
  status?: "error" | "warning" | "done";
  hidden?: boolean;
  /** Field ids that belong to the section; ids starting with the section id also match. */
  fieldIds?: readonly string[];
};

export type EditorStateKind =
  | "ready"
  | "loading"
  | "error"
  | "not-found"
  | "forbidden"
  | "feature-off";

export type EditorPanel = EditorStateKind | "read-only";

const PANEL_PRECEDENCE: readonly EditorStateKind[] = [
  "forbidden",
  "feature-off",
  "not-found",
  "error",
  "loading",
];

export function asideOrder(
  placement: AsidePlacement,
  isDesktop: boolean,
): AsidePlacement {
  if (placement === "hidden") return "hidden";
  return isDesktop ? "after" : placement;
}

export function scrollMargin(barHeight: number, extra = 0): number {
  const bar = Number.isFinite(barHeight) ? Math.max(0, barHeight) : 0;
  const more = Number.isFinite(extra) ? extra : 0;
  return Math.round(bar + more);
}

export function visibleSections<T extends { hidden?: boolean }>(
  sections: readonly T[],
): T[] {
  return sections.filter((s) => !s.hidden);
}

export function sectionOfField(
  fieldId: string,
  sections: readonly EditorSection[],
): string | undefined {
  const listed = sections.find((s) => s.fieldIds?.includes(fieldId));
  if (listed) return listed.id;
  let best: EditorSection | undefined;
  for (const s of sections) {
    const matches =
      fieldId === s.id ||
      (fieldId.startsWith(s.id) && /^[-.:_]/.test(fieldId.slice(s.id.length)));
    if (matches && (!best || s.id.length > best.id.length)) best = s;
  }
  return best?.id;
}

export function issueCounts(
  issues: readonly { fieldId?: string }[],
  sections: readonly EditorSection[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const issue of issues) {
    const id = issue.fieldId
      ? sectionOfField(issue.fieldId, sections)
      : undefined;
    if (id) counts[id] = (counts[id] ?? 0) + 1;
  }
  return counts;
}

export function activeIssueSection(
  issues: readonly { fieldId?: string }[],
  sections: readonly EditorSection[],
): string | undefined {
  for (const issue of issues) {
    const id = issue.fieldId
      ? sectionOfField(issue.fieldId, sections)
      : undefined;
    if (id) return id;
  }
  return undefined;
}

export type BarState = {
  showSave: boolean;
  showDiscard: boolean;
  saveDisabled: boolean;
  discardDisabled: boolean;
  reason?: string;
};

export const BLOCKED_REASON = "Fix the listed problems before saving.";
export const CLEAN_REASON = "No changes to save.";

export function barState({
  dirty,
  saving,
  readOnly,
  blocked,
}: {
  dirty: boolean;
  saving: boolean;
  readOnly: boolean;
  blocked: boolean;
}): BarState {
  if (readOnly) {
    return {
      showSave: false,
      showDiscard: false,
      saveDisabled: true,
      discardDisabled: true,
    };
  }
  const showDiscard = dirty || saving;
  if (saving) {
    return {
      showSave: true,
      showDiscard,
      saveDisabled: true,
      discardDisabled: true,
    };
  }
  if (blocked) {
    return {
      showSave: true,
      showDiscard,
      saveDisabled: true,
      discardDisabled: false,
      reason: BLOCKED_REASON,
    };
  }
  return {
    showSave: true,
    showDiscard,
    saveDisabled: !dirty,
    discardDisabled: false,
    reason: dirty ? undefined : CLEAN_REASON,
  };
}

export function resolveState(
  state: { kind: EditorStateKind } | readonly { kind: EditorStateKind }[],
  readOnly: boolean,
): EditorPanel {
  const kinds = new Set(
    (Array.isArray(state) ? state : [state]).map((s) => s.kind),
  );
  for (const kind of PANEL_PRECEDENCE) if (kinds.has(kind)) return kind;
  return readOnly ? "read-only" : "ready";
}

export function shouldGuardLeave(
  dirty: boolean,
  saving: boolean,
  justSaved: boolean,
): boolean {
  if (justSaved) return false;
  return dirty || saving;
}
