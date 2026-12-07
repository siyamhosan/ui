import { wholePercentText } from "@/registry/bases/radix/lib/percent-text";

export type DonutDatum = {
  id: string;
  label: string;
  value: number;
  /** Any CSS colour. Leave it out and the palette colours the slice. */
  color?: string;
  href?: string;
};

export type DonutSlice = {
  id: string;
  label: string;
  value: number;
  share: number;
  color?: string;
  href?: string;
  /** Position in the input, so a slice keeps its colour when the order changes. */
  order: number;
  kind: "data" | "other" | "unfilled";
  /** The data merged into an "Other" slice. */
  members?: DonutDatum[];
};

export type NormalizeOptions = {
  maxSlices?: number;
  minShare?: number;
  otherLabel?: string;
  /** Denominator override. A sum below it leaves an "Unfilled" slice. */
  total?: number;
  unfilledLabel?: string;
};

export const OTHER_ID = "__other";
export const UNFILLED_ID = "__unfilled";

export const DONUT_PALETTE = [
  "var(--cat-1)",
  "var(--cat-2)",
  "var(--cat-3)",
  "var(--cat-4)",
  "var(--cat-5)",
  "var(--cat-6)",
] as const;

export function isValidValue(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

export function droppedCount(data: readonly DonutDatum[]): number {
  return data.filter((d) => !isValidValue(d.value) && d.value !== 0).length;
}

export function normalizeSlices(
  data: readonly DonutDatum[],
  {
    maxSlices = 6,
    minShare = 0.03,
    otherLabel = "Other",
    total,
    unfilledLabel = "Unfilled",
  }: NormalizeOptions = {},
): DonutSlice[] {
  const valid = data
    .map((d, order) => ({ d, order }))
    .filter(({ d }) => isValidValue(d.value));
  const sum = valid.reduce((n, { d }) => n + d.value, 0);
  if (sum <= 0) return [];
  const denominator = total !== undefined && total > sum ? total : sum;

  const sorted = [...valid].sort(
    (a, b) => b.d.value - a.d.value || a.order - b.order,
  );
  const toSlice = ({ d, order }: (typeof sorted)[number]): DonutSlice => ({
    id: d.id,
    label: d.label,
    value: d.value,
    share: d.value / denominator,
    color: d.color,
    href: d.href,
    order,
    kind: "data",
  });

  const limit = Math.max(1, maxSlices);
  let main = sorted.filter(({ d }) => d.value / denominator >= minShare);
  let tail = sorted.filter(({ d }) => d.value / denominator < minShare);
  if (tail.length < 2) {
    main = [...main, ...tail].sort(
      (a, b) => b.d.value - a.d.value || a.order - b.order,
    );
    tail = [];
  }
  if (main.length + (tail.length > 0 ? 1 : 0) > limit) {
    const keep = Math.max(0, limit - 1);
    tail = [...main.slice(keep), ...tail];
    main = main.slice(0, keep);
  }

  const slices = main.map(toSlice);
  if (tail.length > 0) {
    const value = tail.reduce((n, { d }) => n + d.value, 0);
    slices.push({
      id: OTHER_ID,
      label: otherLabel,
      value,
      share: value / denominator,
      order: Number.MAX_SAFE_INTEGER,
      kind: "other",
      members: tail.map(({ d }) => d),
    });
  }
  if (denominator > sum) {
    slices.push({
      id: UNFILLED_ID,
      label: unfilledLabel,
      value: denominator - sum,
      share: (denominator - sum) / denominator,
      order: Number.MAX_SAFE_INTEGER,
      kind: "unfilled",
    });
  }
  return slices;
}

export type Arc = {
  id: string;
  startDeg: number;
  endDeg: number;
  /** Visible stroke length in SVG units. */
  length: number;
  /** Negative stroke-dashoffset that starts the dash at the slice start. */
  offset: number;
  circumference: number;
};

export const MIN_ARC_DEG = 1;

export function arcs(
  slices: readonly Pick<DonutSlice, "id" | "share">[],
  { gapDeg = 2, radius = 42 }: { gapDeg?: number; radius?: number } = {},
): Arc[] {
  const circumference = 2 * Math.PI * radius;
  const perDeg = circumference / 360;
  const gap = slices.length > 1 ? gapDeg : 0;
  let cursor = 0;
  return slices.map((s) => {
    const span = s.share * 360;
    const visible = Math.max(MIN_ARC_DEG, span - gap);
    const startDeg = cursor + (span - visible) / 2;
    cursor += span;
    return {
      id: s.id,
      startDeg,
      endDeg: startDeg + visible,
      length: visible * perDeg,
      offset: -startDeg * perDeg,
      circumference,
    };
  });
}

export function assignColors(
  slices: readonly DonutSlice[],
  palette: readonly string[] = DONUT_PALETTE,
): Map<string, string> {
  const colors = new Map<string, string>();
  const taken = new Set<number>();
  const data = slices
    .filter((s) => s.kind === "data" && !s.color)
    .sort((a, b) => a.order - b.order);
  for (const s of data) {
    const first = s.order % palette.length;
    let slot = first;
    for (let step = 0; step < palette.length; step++) {
      const candidate = (first + step) % palette.length;
      if (!taken.has(candidate)) {
        slot = candidate;
        break;
      }
    }
    taken.add(slot);
    colors.set(s.id, palette[slot] ?? "currentColor");
  }
  for (const s of slices) {
    if (s.color) colors.set(s.id, s.color);
    else if (s.kind === "other") colors.set(s.id, "var(--muted-foreground)");
    else if (s.kind === "unfilled") colors.set(s.id, "var(--muted)");
  }
  return colors;
}

export function shareText(share: number): string {
  return wholePercentText(share);
}

export function ariaSummary(
  slices: readonly DonutSlice[],
  totalText: string,
  label: string,
): string {
  const n = slices.length;
  return `${label}, ${n} ${n === 1 ? "item" : "items"}, total ${totalText}`;
}

export type TableRow = {
  id: string;
  label: string;
  value: string;
  share: string;
};

export function tableRows(
  slices: readonly DonutSlice[],
  formatValue: (n: number) => string,
  formatPercent: (share: number) => string = shareText,
): TableRow[] {
  return slices.map((s) => ({
    id: s.id,
    label: s.label,
    value: formatValue(s.value),
    share: formatPercent(s.share),
  }));
}

export type ArrowKey = "ArrowLeft" | "ArrowRight" | "ArrowUp" | "ArrowDown";

export function activeAfterKey(
  slices: readonly Pick<DonutSlice, "id">[],
  activeId: string | null,
  key: string,
): string | null {
  if (slices.length === 0) return null;
  const forward = key === "ArrowRight" || key === "ArrowDown";
  const backward = key === "ArrowLeft" || key === "ArrowUp";
  if (!forward && !backward) return activeId;
  const index = slices.findIndex((s) => s.id === activeId);
  if (index < 0) return slices[forward ? 0 : slices.length - 1]?.id ?? null;
  const next = (index + (forward ? 1 : -1) + slices.length) % slices.length;
  return slices[next]?.id ?? null;
}
