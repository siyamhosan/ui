export function splitOverflow<T>(
  items: readonly T[],
  max: number,
  collapseSingle = true,
): { shown: T[]; hidden: T[] } {
  const limit = Math.max(0, Number.isFinite(max) ? Math.floor(max) : 0);
  const hiddenCount = items.length - limit;
  if (hiddenCount <= 0 || (hiddenCount === 1 && collapseSingle && limit > 0))
    return { shown: [...items], hidden: [] };
  return { shown: items.slice(0, limit), hidden: items.slice(limit) };
}

export function fitCount(
  widths: readonly number[],
  gap: number,
  available: number,
  triggerWidth: number,
): number {
  const total = widths.length;
  if (total === 0) return 0;
  let best = 1;
  let used = 0;
  for (let n = 1; n <= total; n++) {
    used += (widths[n - 1] ?? 0) + (n > 1 ? gap : 0);
    const trigger = n < total ? gap + triggerWidth : 0;
    if (used + trigger <= available) best = n;
  }
  return best;
}

export function moreText(
  hidden: number,
  noun = "more",
): {
  text: string;
  label: string;
} {
  const count = Math.max(0, hidden);
  return {
    text: `+${count}`,
    label: noun === "more" ? `${count} more` : `${count} more ${noun}`,
  };
}

export function dedupeByKey<T>(
  items: readonly T[],
  getKey: (item: T) => string,
): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    const key = getKey(item);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}
