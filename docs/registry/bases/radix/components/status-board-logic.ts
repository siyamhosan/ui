export function nextCardPosition(
  key: string,
  col: number,
  row: number,
  counts: readonly number[],
): { col: number; row: number } | null {
  const cols = counts.length;
  if (cols === 0) return null;
  if (key === "ArrowDown")
    return row + 1 < (counts[col] ?? 0) ? { col, row: row + 1 } : null;
  if (key === "ArrowUp") return row > 0 ? { col, row: row - 1 } : null;
  if (key === "ArrowLeft" || key === "ArrowRight") {
    const step = key === "ArrowLeft" ? -1 : 1;
    for (let c = col + step; c >= 0 && c < cols; c += step) {
      const n = counts[c] ?? 0;
      if (n > 0) return { col: c, row: Math.min(row, n - 1) };
    }
  }
  return null;
}

export function groupByColumn<T>(
  items: readonly T[],
  columnKeys: readonly string[],
  getColumn: (item: T) => string,
  fallback?: string,
): Record<string, T[]> {
  const out: Record<string, T[]> = Object.fromEntries(
    columnKeys.map((k) => [k, [] as T[]]),
  );
  for (const item of items) {
    const key = getColumn(item);
    const target = out[key] ? key : fallback;
    if (target && out[target]) out[target].push(item);
  }
  return out;
}

export type CardPosition = { col: number; row: number };

export function tabStop(
  remembered: CardPosition | null,
  counts: readonly number[],
): CardPosition {
  if (remembered) {
    const n = counts[remembered.col] ?? 0;
    if (n > 0)
      return { col: remembered.col, row: Math.min(remembered.row, n - 1) };
  }
  const first = counts.findIndex((n) => n > 0);
  return { col: Math.max(0, first), row: 0 };
}
