import { wholePercentText } from "@/registry/bases/radix/lib/percent-text";

/** One stage of a funnel as the caller has it. `color`: a CSS colour for its band (else the funnel's blue). */
export type FunnelStageInput = {
  key: string;
  label: string;
  count: number;
  color?: string;
};

export type FunnelStageRow = FunnelStageInput & {
  number: number;
  share: number;
  dropped: number;
  droppedShare: number | null;
  highlighted: boolean;
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export function funnelStages(
  stages: readonly FunnelStageInput[],
  highlightKey?: string | null,
): FunnelStageRow[] {
  const first = stages[0]?.count ?? 0;
  return stages.map((s, i) => {
    const previous = i === 0 ? null : (stages[i - 1]?.count ?? 0);
    const dropped = previous === null ? 0 : Math.max(0, previous - s.count);
    return {
      ...s,
      number: i + 1,
      share: first > 0 ? clamp01(s.count / first) : 0,
      dropped,
      droppedShare:
        previous === null || previous <= 0 ? null : dropped / previous,
      highlighted: highlightKey != null && s.key === highlightKey,
    };
  });
}

export function funnelConversion(
  stages: readonly { count: number }[],
): number | null {
  const first = stages[0]?.count ?? 0;
  const last = stages[stages.length - 1]?.count ?? 0;
  return first > 0 ? clamp01(last / first) : null;
}

export type FunnelUnits = { one: string; many: string };

const counted = (n: number, units: FunnelUnits) =>
  `${n.toLocaleString("en-US")} ${n === 1 ? units.one : units.many}`;

export function stageAriaText(
  row: FunnelStageRow,
  units: FunnelUnits,
  highlightLabel: string,
): string {
  let text = `Stage ${row.number}, ${row.label}: ${counted(row.count, units)}, ${wholePercentText(row.share)} of the first stage.`;
  if (row.droppedShare !== null && row.dropped > 0)
    text += ` ${counted(row.dropped, units)} (${wholePercentText(row.droppedShare)}) dropped off since the stage before.`;
  if (row.highlighted) text += ` ${highlightLabel}.`;
  return text;
}

export const BAND_MAX = 76;
export const BAND_MIN = 4;
export const HAIRLINE = 0.6;
export const HALO_EXTRA = [10, 20] as const;
export const RIBBON_LAYOUT = { row: 64, gap: 40, flat: 24 } as const;

export function bandWidths(counts: readonly number[]): number[] {
  const first = counts[0] ?? 0;
  return counts.map((c) =>
    first > 0 && c > 0
      ? Math.max(BAND_MIN, BAND_MAX * Math.min(1, c / first))
      : HAIRLINE,
  );
}

export function haloWidths(widths: readonly number[], extra: number): number[] {
  return widths.map((w) => (w <= HAIRLINE ? w : Math.min(100, w + extra)));
}

export const stageCenterY = (i: number) =>
  i * (RIBBON_LAYOUT.row + RIBBON_LAYOUT.gap) + RIBBON_LAYOUT.row / 2;

export const ribbonHeight = (n: number) =>
  n <= 0 ? 0 : n * RIBBON_LAYOUT.row + (n - 1) * RIBBON_LAYOUT.gap;

type Point = [number, number];
export type RibbonSegment =
  | { kind: "line"; from: Point; to: Point }
  | { kind: "curve"; from: Point; c1: Point; c2: Point; to: Point };

export function ribbonSegments(widths: readonly number[]): RibbonSegment[] {
  const { flat } = RIBBON_LAYOUT;
  const bottom = ribbonHeight(widths.length);
  const x = (w: number) => 50 + w / 2;
  const pieces: RibbonSegment[] = [];
  widths.forEach((w, i) => {
    const last = i === widths.length - 1;
    const top: Point = i === 0 ? [x(w), 0] : [x(w), stageCenterY(i) - flat / 2];
    const end: Point = [x(w), last ? bottom : stageCenterY(i) + flat / 2];
    pieces.push({ kind: "line", from: top, to: end });
    const next = widths[i + 1];
    if (next === undefined) return;
    const to: Point = [x(next), stageCenterY(i + 1) - flat / 2];
    const mid = (end[1] + to[1]) / 2;
    pieces.push({
      kind: "curve",
      from: end,
      c1: [end[0], mid],
      c2: [to[0], mid],
      to,
    });
  });
  return pieces;
}

const num = (n: number) => `${Math.round(n * 100) / 100}`;
const pt = ([px, py]: Point) => `${num(px)} ${num(py)}`;
const mirror = ([px, py]: Point): Point => [100 - px, py];

export function ribbonPath(widths: readonly number[]): string {
  const pieces = ribbonSegments(widths);
  const start = pieces[0];
  const end = pieces.at(-1);
  if (!start || !end) return "";
  let d = `M${pt(start.from)}`;
  for (const p of pieces)
    d +=
      p.kind === "line"
        ? `L${pt(p.to)}`
        : `C${pt(p.c1)} ${pt(p.c2)} ${pt(p.to)}`;
  d += `L${pt(mirror(end.to))}`;
  for (const p of [...pieces].reverse())
    d +=
      p.kind === "line"
        ? `L${pt(mirror(p.from))}`
        : `C${pt(mirror(p.c2))} ${pt(mirror(p.c1))} ${pt(mirror(p.from))}`;
  return `${d}Z`;
}

export const DEFAULT_BAND_COLOR = "var(--info)";

// Blends each stage's colour across its S-curve, so the gradient has no seams.
export function bandGradientStops(
  colors: readonly (string | undefined)[],
): { offset: number; color: string }[] | null {
  if (!colors.some(Boolean)) return null;
  const height = ribbonHeight(colors.length);
  const { flat } = RIBBON_LAYOUT;
  const at = (y: number) => Math.round((y / height) * 10_000) / 10_000;
  return colors.flatMap((c, i) => {
    const color = c ?? DEFAULT_BAND_COLOR;
    const top = i === 0 ? 0 : stageCenterY(i) - flat / 2;
    const bottom =
      i === colors.length - 1 ? height : stageCenterY(i) + flat / 2;
    return [
      { offset: at(top), color },
      { offset: at(bottom), color },
    ];
  });
}
