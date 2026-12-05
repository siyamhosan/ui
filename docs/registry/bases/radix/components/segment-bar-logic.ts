export type SegmentInput = {
  key?: string;
  label: string;
  value: number;
  /** Parts in a row with the same group sit under one header in the list legend ("Filling in the form · 9"). */
  group?: string;
};

export function segmentShares(segments: readonly SegmentInput[]): number[] {
  const total = segments.reduce((n, s) => n + Math.max(0, s.value), 0);
  return segments.map((s) => (total > 0 ? Math.max(0, s.value) / total : 0));
}

// Literal classes, since Tailwind must see them whole.
export const RAMP_FILL = [
  "bg-info",
  "bg-info/75",
  "bg-info/55",
  "bg-info/40",
  "bg-info/28",
  "bg-info/18",
] as const;

export function rampFill(index: number): string {
  return RAMP_FILL[Math.min(index, RAMP_FILL.length - 1)] ?? RAMP_FILL[0];
}

// No blue, so a blue chart beside the bar stays distinct.
// Past the sixth part the hues repeat; the legend text carries the meaning.
export const CATEGORICAL_FILL = [
  "bg-cat-1",
  "bg-cat-2",
  "bg-cat-3",
  "bg-cat-4",
  "bg-cat-5",
  "bg-cat-6",
] as const;

export type SegmentPalette = "ramp" | "categorical";

export function segmentFill(index: number, palette: SegmentPalette): string {
  if (palette === "ramp") return rampFill(index);
  return (
    CATEGORICAL_FILL[Math.max(0, index) % CATEGORICAL_FILL.length] ??
    CATEGORICAL_FILL[0]
  );
}

export function categoricalColor(index: number): string {
  return `var(--cat-${(Math.max(0, index) % CATEGORICAL_FILL.length) + 1})`;
}

export function colorRamp(color: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => {
    if (i === 0) return color;
    const percent = Math.round(100 - (i * 55) / (count - 1));
    return `color-mix(in oklab, ${color} ${percent}%, var(--card))`;
  });
}

export type LegendRow =
  | { kind: "part"; index: number; nested: boolean }
  | {
      kind: "group";
      label: string;
      value: number;
      share: number;
      first: number;
    };

export function legendRows(segments: readonly SegmentInput[]): LegendRow[] {
  const shares = segmentShares(segments);
  const rows: LegendRow[] = [];
  segments.forEach((s, i) => {
    if (s.group !== undefined && segments[i - 1]?.group !== s.group) {
      let value = 0;
      let share = 0;
      for (let j = i; segments[j]?.group === s.group; j++) {
        value += Math.max(0, segments[j]?.value ?? 0);
        share += shares[j] ?? 0;
      }
      rows.push({ kind: "group", label: s.group, value, share, first: i });
    }
    rows.push({ kind: "part", index: i, nested: s.group !== undefined });
  });
  return rows;
}
