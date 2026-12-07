export type NumRange = { from: number; to: number };

export type RangeParse =
  | { ok: true; ranges: NumRange[]; count: number }
  | { ok: false; message: string };

export function parseRanges(
  text: string,
  opts: { min?: number; max?: number; maxCount?: number } = {},
): RangeParse {
  // Join "1 - 5" into "1-5" first, or the space split would cut the range apart.
  const parts = text
    .replace(/\s*([-–])\s*/g, "$1")
    .split(/[,;\s]+/)
    .filter(Boolean);
  const raw: NumRange[] = [];
  for (const part of parts) {
    const m = /^(\d+)(?:\s*[-–]\s*(\d+))?$/.exec(part);
    if (!m)
      return {
        ok: false,
        message: `"${part}" is not a number or a range like 1-5.`,
      };
    const from = Number(m[1]);
    const to = m[2] === undefined ? from : Number(m[2]);
    if (to < from)
      return {
        ok: false,
        message: `"${part}" runs backwards; write ${to}-${from}.`,
      };
    if (opts.min !== undefined && from < opts.min)
      return {
        ok: false,
        message: `${from} is below the minimum ${opts.min}.`,
      };
    if (opts.max !== undefined && to > opts.max)
      return { ok: false, message: `${to} is above the maximum ${opts.max}.` };
    raw.push({ from, to });
  }
  raw.sort((a, b) => a.from - b.from);
  const ranges: NumRange[] = [];
  for (const r of raw) {
    const last = ranges.at(-1);
    if (last && r.from <= last.to + 1) last.to = Math.max(last.to, r.to);
    else ranges.push({ ...r });
  }
  const count = ranges.reduce((n, r) => n + (r.to - r.from + 1), 0);
  if (opts.maxCount !== undefined && count > opts.maxCount)
    return {
      ok: false,
      message: `That selects ${count} numbers; the limit is ${opts.maxCount}.`,
    };
  return { ok: true, ranges, count };
}

export function formatRange(r: NumRange): string {
  return r.from === r.to ? String(r.from) : `${r.from}-${r.to}`;
}

export function formatRanges(ranges: readonly NumRange[]): string {
  return ranges.map(formatRange).join(", ");
}

export function inRanges(n: number, ranges: readonly NumRange[]): boolean {
  return ranges.some((r) => n >= r.from && n <= r.to);
}

export function expandRanges(ranges: readonly NumRange[]): number[] {
  return ranges.flatMap((r) =>
    Array.from({ length: r.to - r.from + 1 }, (_, i) => r.from + i),
  );
}
