export function moveId(
  ids: readonly string[],
  id: string,
  dir: -1 | 1,
): string[] {
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return [...ids];
  const next = [...ids];
  const a = next[i] as string;
  next[i] = next[j] as string;
  next[j] = a;
  return next;
}

export function cleanName(next: string, current: string): string | null {
  const t = next.trim();
  return t && t !== current ? t : null;
}

export function stepId(
  ids: readonly string[],
  from: string | null,
  dir: -1 | 1,
): string | null {
  if (!ids.length) return null;
  const i = from === null ? -1 : ids.indexOf(from);
  if (i < 0) return ids[dir === 1 ? 0 : ids.length - 1] ?? null;
  return ids[Math.min(ids.length - 1, Math.max(0, i + dir))] ?? null;
}

export function tabStopId(
  ids: readonly string[],
  selectedId: string | null | undefined,
): string | null {
  if (selectedId && ids.includes(selectedId)) return selectedId;
  return ids[0] ?? null;
}

export function dropIndexAt(midpoints: readonly number[], y: number): number {
  const i = midpoints.findIndex((mid) => y < mid);
  return i < 0 ? midpoints.length : i;
}

export function moveToDrop(
  ids: readonly string[],
  id: string,
  drop: number,
): string[] {
  const from = ids.indexOf(id);
  if (from < 0 || drop === from || drop === from + 1) return [...ids];
  const next = ids.filter((x) => x !== id);
  next.splice(drop > from ? drop - 1 : drop, 0, id);
  return next;
}

export function positionAnnouncement(
  name: string,
  ids: readonly string[],
  id: string,
): string {
  return `${name} moved to position ${ids.indexOf(id) + 1} of ${ids.length}.`;
}
