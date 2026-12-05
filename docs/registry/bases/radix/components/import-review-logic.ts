export type ImportRowStatus = "ok" | "warning" | "error" | "skipped";
export type ImportFilter = "all" | "ok" | "warning" | "error" | "skipped";

export type ImportCounts = Record<ImportRowStatus, number> & { all: number };

export function countRows(
  rows: readonly { status: ImportRowStatus }[],
): ImportCounts {
  const c: ImportCounts = {
    all: rows.length,
    ok: 0,
    warning: 0,
    error: 0,
    skipped: 0,
  };
  for (const r of rows) c[r.status] += 1;
  return c;
}

export function filterRows<R extends { status: ImportRowStatus }>(
  rows: readonly R[],
  filter: ImportFilter,
): R[] {
  return filter === "all" ? [...rows] : rows.filter((r) => r.status === filter);
}

export function importBlocker(counts: ImportCounts): string | null {
  if (counts.error > 0)
    return `${counts.error} ${counts.error === 1 ? "row has" : "rows have"} errors. Fix or skip ${counts.error === 1 ? "it" : "them"}.`;
  if (counts.ok + counts.warning === 0) return "No rows to import.";
  return null;
}
