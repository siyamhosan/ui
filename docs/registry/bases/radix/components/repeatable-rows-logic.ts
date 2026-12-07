export type RowLimits = { min?: number; max?: number };
export type RowKeyed = { id: string };
export type RowErrors = Record<string, string | undefined>;

export function canAddRow(count: number, { max }: RowLimits): boolean {
  return max === undefined || count < max;
}

export function canRemoveRow(count: number, { min }: RowLimits): boolean {
  return min === undefined || count > min;
}

export function addRow<T extends RowKeyed>(
  rows: readonly T[],
  row: T,
  limits: RowLimits = {},
): T[] {
  return canAddRow(rows.length, limits) ? [...rows, row] : [...rows];
}

export function removeRow<T extends RowKeyed>(
  rows: readonly T[],
  id: string,
  limits: RowLimits = {},
): T[] {
  return canRemoveRow(rows.length, limits)
    ? rows.filter((r) => r.id !== id)
    : [...rows];
}

export function updateRow<T extends RowKeyed>(
  rows: readonly T[],
  id: string,
  patch: Partial<T>,
): T[] {
  return rows.map((r) => (r.id === id ? { ...r, ...patch } : r));
}

export function moveRow<T extends RowKeyed>(
  rows: readonly T[],
  id: string,
  delta: number,
): T[] {
  const from = rows.findIndex((r) => r.id === id);
  if (from < 0) return [...rows];
  const to = Math.min(rows.length - 1, Math.max(0, from + delta));
  if (to === from) return [...rows];
  const next = [...rows];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item as T);
  return next;
}

export function validateRows<T extends RowKeyed>(
  rows: readonly T[],
  validate: (row: T, index: number) => RowErrors,
): Map<string, RowErrors> {
  const out = new Map<string, RowErrors>();
  rows.forEach((row, i) => {
    const errs = validate(row, i);
    if (Object.values(errs).some(Boolean)) out.set(row.id, errs);
  });
  return out;
}

export type CountState = "below-min" | "ok" | "at-max";

export function countState(count: number, { min, max }: RowLimits): CountState {
  if (min !== undefined && count < min) return "below-min";
  if (max !== undefined && count >= max) return "at-max";
  return "ok";
}

export function countCaption(
  count: number,
  { min, max }: RowLimits,
  noun = "row",
): string {
  const plural = (n: number) => `${n} ${noun}${n === 1 ? "" : "s"}`;
  if (min !== undefined && count < min)
    return `${plural(count)}, at least ${min} needed`;
  if (max !== undefined) return `${count} of ${max} ${noun}s`;
  return plural(count);
}

export const FLIP_MAX_ROWS = 50;

export function shouldAnimateRows(count: number): boolean {
  return count <= FLIP_MAX_ROWS;
}

export function duplicateRow<T extends RowKeyed>(
  rows: readonly T[],
  id: string,
  copy: T,
  limits: RowLimits = {},
): T[] {
  const at = rows.findIndex((r) => r.id === id);
  if (at < 0 || !canAddRow(rows.length, limits)) return [...rows];
  const next = [...rows];
  next.splice(at + 1, 0, copy);
  return next;
}

export function reorderDelta(key: string, altKey: boolean): -1 | 0 | 1 {
  if (!altKey) return 0;
  if (key === "ArrowUp") return -1;
  return key === "ArrowDown" ? 1 : 0;
}
