export type MapTarget = {
  key: string;
  label: string;
  required?: boolean;
  /** Heading the target is listed under in the picker ("Team", "Player"). */
  group?: string;
  /** Many columns may map here (e.g. "New Custom field · Text"); never "matched twice". */
  many?: boolean;
};

export type MapColumn = {
  source: string;
  samples: readonly string[];
  /** Set when the target came from `autoMatch`; shown as a quiet tag. */
  autoMatched?: boolean;
  /** Target key, or null for "do not import". */
  target: string | null;
  /** Set when the column repeats a block mapped elsewhere, shown instead of a picker. */
  repeatOf?: string;
  /** Short word when this column needs another look ("Renamed"). */
  attention?: string;
  /** Left out on purpose ("Ignore" in the picker), not just not mapped yet. */
  ignored?: boolean;
};

export const IGNORE_TARGET = "__ignore";

// Unicode-aware: "Prénom" or "名前" must not collapse to "".
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}]/gu, "");

export function autoMatch(
  sources: readonly string[],
  targets: readonly MapTarget[],
): Record<string, string | null> {
  const used = new Set<string>();
  const out: Record<string, string | null> = {};
  for (const source of sources) {
    const key = norm(source);
    const hit = !key
      ? undefined
      : targets.find(
          (t) =>
            !used.has(t.key) &&
            (norm(t.key) === norm(source) || norm(t.label) === norm(source)),
        );
    out[source] = hit?.key ?? null;
    if (hit) used.add(hit.key);
  }
  return out;
}

export type MappingReport = {
  mapped: number;
  skipped: number;
  missingRequired: MapTarget[];
  /** target key -> sources that all map to it (2 or more). */
  duplicates: Record<string, string[]>;
  ready: boolean;
};

export function analyzeMapping(
  columns: readonly MapColumn[],
  targets: readonly MapTarget[],
): MappingReport {
  const bySource: Record<string, string[]> = {};
  for (const c of columns) {
    if (!c.target) continue;
    bySource[c.target] = [...(bySource[c.target] ?? []), c.source];
  }
  const many = new Set(targets.filter((t) => t.many).map((t) => t.key));
  const duplicates = Object.fromEntries(
    Object.entries(bySource).filter(([k, s]) => s.length > 1 && !many.has(k)),
  );
  const missingRequired = targets.filter((t) => t.required && !bySource[t.key]);
  const mapped = columns.filter((c) => c.target).length;
  return {
    mapped,
    skipped: columns.length - mapped,
    missingRequired,
    duplicates,
    ready: missingRequired.length === 0 && Object.keys(duplicates).length === 0,
  };
}
