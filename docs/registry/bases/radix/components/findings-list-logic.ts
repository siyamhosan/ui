export type FindingSeverity = "error" | "warning" | "info";

const RANK: Record<FindingSeverity, number> = { error: 0, warning: 1, info: 2 };

export function sortFindings<T extends { severity: FindingSeverity }>(
  items: readonly T[],
): T[] {
  return items
    .map((item, i) => ({ item, i }))
    .sort((a, b) => RANK[a.item.severity] - RANK[b.item.severity] || a.i - b.i)
    .map((x) => x.item);
}

export function countBySeverity(
  items: readonly { severity: FindingSeverity }[],
): Record<FindingSeverity, number> {
  const out = { error: 0, warning: 0, info: 0 };
  for (const it of items) out[it.severity] += 1;
  return out;
}

export function summarizeFindings(
  counts: Record<FindingSeverity, number>,
): string {
  const word = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
  const parts = [
    counts.error ? word(counts.error, "error") : "",
    counts.warning ? word(counts.warning, "warning") : "",
    counts.info ? word(counts.info, "note") : "",
  ].filter(Boolean);
  return parts.join(", ");
}

export function orderFindings<T extends { severity: FindingSeverity }>(
  items: readonly T[],
  sort = true,
): T[] {
  return sort ? sortFindings(items) : [...items];
}
