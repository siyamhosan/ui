import type { StatusTone } from "@/registry/bases/radix/components/status-badge";

export type CutLine = {
  /** The line sits below the last row whose rank is <= this. */
  afterRank: number;
  label: string;
};

export type Outcome = "advance" | "wildcard" | "out" | "dq";

export const OUTCOME: Record<Outcome, { label: string; tone: StatusTone }> = {
  advance: { label: "Advances", tone: "success" },
  wildcard: { label: "Wild card", tone: "info" },
  out: { label: "Eliminated", tone: "neutral" },
  dq: { label: "Disqualified", tone: "error" },
};

export type TieEntry = { id: string; rank: number; tied?: boolean };

export function tiedIds(entries: readonly TieEntry[]): Set<string> {
  const count = new Map<number, number>();
  for (const e of entries) count.set(e.rank, (count.get(e.rank) ?? 0) + 1);
  const out = new Set<string>();
  for (const e of entries) {
    if (e.tied ?? (count.get(e.rank) ?? 0) > 1) out.add(e.id);
  }
  return out;
}

export function tieGroups(entries: readonly TieEntry[]): Map<number, string[]> {
  const tied = tiedIds(entries);
  const out = new Map<number, string[]>();
  let run: { rank: number; ids: string[] } | null = null;
  for (const e of entries) {
    if (!tied.has(e.id)) {
      run = null;
      continue;
    }
    // An explicit `tied` flag joins neighbours even with unique ranks; otherwise a new rank starts a new run.
    if (run && (e.tied === true || run.rank === e.rank)) run.ids.push(e.id);
    else {
      run = { rank: e.rank, ids: [e.id] };
      out.set(e.rank, run.ids);
    }
  }
  return out;
}

export function rankLabel(rank: number, tied: boolean): string {
  return tied ? `T${rank}` : String(rank);
}

// Cut lines are keyed by the row index they follow; `ranks` must be sorted.
export function cutLinesByIndex(
  ranks: readonly number[],
  cutLines: readonly CutLine[],
): Map<number, CutLine[]> {
  const out = new Map<number, CutLine[]>();
  for (const line of cutLines) {
    for (let i = 0; i < ranks.length - 1; i++) {
      if (ranks[i]! <= line.afterRank && ranks[i + 1]! > line.afterRank) {
        out.set(i, [...(out.get(i) ?? []), line]);
      }
    }
  }
  return out;
}

export type Movement = { dir: "up" | "down" | "same"; text: string };

export function describeMovement(delta: number | undefined): Movement | null {
  if (delta === undefined || !Number.isFinite(delta)) return null;
  if (delta === 0) return { dir: "same", text: "No change" };
  const n = Math.abs(Math.round(delta));
  return delta > 0
    ? { dir: "up", text: `Up ${n} ${n === 1 ? "place" : "places"}` }
    : { dir: "down", text: `Down ${n} ${n === 1 ? "place" : "places"}` };
}
