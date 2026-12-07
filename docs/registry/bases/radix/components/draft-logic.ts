export type DraftState<T> = {
  /** Last server value the draft is measured against. */
  baseline: T;
  draft: T;
  /** Newer server value that arrived while the draft was dirty, else null. */
  conflict: T | null;
};

export type DraftAction<T> =
  | { type: "edit"; draft: T }
  | { type: "server"; server: T }
  | { type: "keepMine" }
  | { type: "acceptServer" }
  | { type: "discard" }
  | { type: "saved"; value: T };

export function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every(
    (k) =>
      Object.hasOwn(b, k) &&
      deepEqual(
        (a as Record<string, unknown>)[k],
        (b as Record<string, unknown>)[k],
      ),
  );
}

export function initDraft<T>(server: T): DraftState<T> {
  return { baseline: server, draft: server, conflict: null };
}

export function isDirty<T>(s: DraftState<T>): boolean {
  return !deepEqual(s.draft, s.baseline);
}

export function changedKeys<T extends object>(s: DraftState<T>): string[] {
  const keys = new Set([...Object.keys(s.baseline), ...Object.keys(s.draft)]);
  return [...keys].filter(
    (k) =>
      !deepEqual(
        (s.baseline as Record<string, unknown>)[k],
        (s.draft as Record<string, unknown>)[k],
      ),
  );
}

export function reduceDraft<T>(
  s: DraftState<T>,
  a: DraftAction<T>,
): DraftState<T> {
  switch (a.type) {
    case "edit":
      return { ...s, draft: a.draft };
    case "server": {
      // Server is back at the baseline: any pending conflict no longer applies.
      if (deepEqual(a.server, s.baseline))
        return s.conflict === null ? s : { ...s, conflict: null };
      // Clean draft: follow the server silently.
      if (!isDirty(s)) return initDraft(a.server);
      // Dirty draft that already equals the new server value: nothing to resolve.
      if (deepEqual(a.server, s.draft)) return initDraft(a.server);
      return deepEqual(a.server, s.conflict) ? s : { ...s, conflict: a.server };
    }
    case "keepMine":
      // Keep the edits, but measure them against the newer server value.
      return s.conflict === null
        ? s
        : { baseline: s.conflict, draft: s.draft, conflict: null };
    case "acceptServer":
      return s.conflict === null ? s : initDraft(s.conflict);
    case "discard":
      return { ...s, draft: s.baseline, conflict: null };
    case "saved":
      return initDraft(a.value);
  }
}
