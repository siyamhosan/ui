export type ScrollSpyItem = {
  id: string;
  label: string;
  level?: 1 | 2;
  status?: "error" | "warning" | "done";
  hidden?: boolean;
};

export type SectionRect = { id: string; top: number; bottom: number };

export const STATUS_TEXT = {
  error: "has errors",
  warning: "has warnings",
  done: "done",
} as const;

export function visibleItems<T extends { hidden?: boolean }>(
  items: readonly T[],
): T[] {
  return items.filter((i) => !i.hidden);
}

export function flattenLevels<T extends { level?: 1 | 2 }>(
  items: readonly T[],
): (T & { level: 1 | 2 })[] {
  return items.map((i) => ({ ...i, level: i.level ?? 1 }));
}

export function pickActive(
  sections: readonly SectionRect[],
  offset: number,
  atEnd = false,
): string | null {
  const first = sections[0];
  if (!first) return null;
  if (atEnd) return sections[sections.length - 1]!.id;
  let active = first.id;
  for (const s of sections) {
    if (s.top <= offset + 1) active = s.id;
  }
  return active;
}

export function nextActiveOnJump(
  picked: string | null,
  lockedId: string | null,
): string | null {
  return lockedId ?? picked;
}

export function resolveHash(
  hash: string,
  ids: readonly string[],
): string | null {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!raw) return null;
  let id = raw;
  try {
    id = decodeURIComponent(raw);
  } catch {
    // A malformed escape is matched as written.
  }
  return ids.includes(id) ? id : null;
}

export function shouldUpdateHash(
  current: string,
  next: string | null,
): boolean {
  return next !== null && current !== `#${next}`;
}
