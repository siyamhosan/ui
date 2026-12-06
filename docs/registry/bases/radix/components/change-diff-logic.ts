export type DiffKind = "added" | "removed" | "changed" | "unchanged";

export type DiffEntry = {
  /** Dotted path, e.g. "address.city". */
  path: string;
  kind: DiffKind;
  before?: unknown;
  after?: unknown;
};

const MAX_DEPTH = 2;

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" &&
  v !== null &&
  !Array.isArray(v) &&
  !(v instanceof Date);

function flatten(
  value: unknown,
  prefix: string,
  depth: number,
  out: Map<string, unknown>,
) {
  if (!isPlainObject(value)) return;
  for (const [key, child] of Object.entries(value)) {
    if (child === undefined) continue;
    const path = prefix ? `${prefix}.${key}` : key;
    if (isPlainObject(child) && depth < MAX_DEPTH) {
      flatten(child, path, depth + 1, out);
    } else {
      out.set(path, child);
    }
  }
}

const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);

export function diffRecords(before: unknown, after: unknown): DiffEntry[] {
  const a = new Map<string, unknown>();
  const b = new Map<string, unknown>();
  flatten(before, "", 0, a);
  flatten(after, "", 0, b);
  const paths = [...new Set([...a.keys(), ...b.keys()])];
  return paths.map((path): DiffEntry => {
    const inA = a.has(path);
    const inB = b.has(path);
    if (inA && !inB) return { path, kind: "removed", before: a.get(path) };
    if (!inA && inB) return { path, kind: "added", after: b.get(path) };
    const kind = same(a.get(path), b.get(path)) ? "unchanged" : "changed";
    return { path, kind, before: a.get(path), after: b.get(path) };
  });
}

export function diffCounts(entries: readonly DiffEntry[]) {
  const counts = { added: 0, removed: 0, changed: 0, unchanged: 0 };
  for (const e of entries) counts[e.kind] += 1;
  return counts;
}

export function formatDiffValue(value: unknown): string {
  if (value === undefined) return "—";
  if (value === null) return "null";
  if (typeof value === "string") return value === "" ? "(empty)" : value;
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}
