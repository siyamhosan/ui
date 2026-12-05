export type InlineCommit =
  | { kind: "noop" }
  | { kind: "invalid"; message: string }
  | { kind: "save"; value: string };

export function resolveCommit(
  draft: string,
  current: string,
  validate?: (value: string) => string | null,
): InlineCommit {
  const value = draft.trim();
  if (value === current.trim()) return { kind: "noop" };
  const message = validate?.(value);
  if (message) return { kind: "invalid", message };
  return { kind: "save", value };
}

export type Held = { next: string; base: string };

// Keep the saved value on screen until the parent shows it or moves on, so the old value does not flash back.
export function shouldRelease(
  held: Held | null,
  value: string,
  saving: boolean,
): boolean {
  if (!held || saving) return false;
  return value === held.next || value !== held.base;
}
