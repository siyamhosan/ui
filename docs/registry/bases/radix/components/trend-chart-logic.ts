const clean = (n: number) => Number(n.toPrecision(12));

function niceStep(v: number): number {
  const power = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 5, 10])
    if (m * power >= v * (1 - 1e-9)) return clean(m * power);
  return clean(10 * power);
}

export function yScale(
  values: readonly (number | null | undefined)[],
  { steps = 4, whole = true }: { steps?: number; whole?: boolean } = {},
): { max: number; ticks: number[] } {
  const top = Math.max(
    0,
    ...values.filter(
      (v): v is number => typeof v === "number" && Number.isFinite(v),
    ),
  );
  if (top <= 0) return { max: 1, ticks: [0, 1] };
  let step = niceStep(top / steps);
  if (whole) step = Math.max(1, step);
  const n = Math.ceil(clean(top / step));
  const ticks = Array.from({ length: n + 1 }, (_, i) => clean(i * step));
  return { max: ticks[n] ?? step, ticks };
}

export function xLabelIndices(count: number, max: number): number[] {
  if (count <= 0) return [];
  const every = Math.max(1, Math.ceil(count / Math.max(1, max)));
  const out: number[] = [];
  for (let i = count - 1; i >= 0; i -= every) out.unshift(i);
  return out;
}

export type XY = { x: number; y: number };

const r2 = (n: number) => Math.round(n * 100) / 100;

export function smoothPath(points: readonly XY[]): string {
  const p = points;
  const first = p[0];
  if (!first) return "";
  const head = `M${r2(first.x)} ${r2(first.y)}`;
  if (p.length === 1) return head;
  if (p.length === 2) return `${head} L${r2(p[1]?.x ?? 0)} ${r2(p[1]?.y ?? 0)}`;
  const n = p.length;
  const dx: number[] = [];
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const a = p[i] as XY;
    const b = p[i + 1] as XY;
    dx.push(b.x - a.x);
    slope.push(b.x === a.x ? 0 : (b.y - a.y) / (b.x - a.x));
  }
  const m: number[] = [slope[0] ?? 0];
  for (let i = 1; i < n - 1; i++) {
    const s0 = slope[i - 1] ?? 0;
    const s1 = slope[i] ?? 0;
    if (s0 * s1 <= 0) m.push(0);
    else {
      const w0 = 2 * (dx[i] ?? 0) + (dx[i - 1] ?? 0);
      const w1 = (dx[i] ?? 0) + 2 * (dx[i - 1] ?? 0);
      m.push((w0 + w1) / (w0 / s0 + w1 / s1));
    }
  }
  m.push(slope[n - 2] ?? 0);
  let d = head;
  for (let i = 0; i < n - 1; i++) {
    const a = p[i] as XY;
    const b = p[i + 1] as XY;
    const h = (dx[i] ?? 0) / 3;
    d += ` C${r2(a.x + h)} ${r2(a.y + (m[i] ?? 0) * h)} ${r2(b.x - h)} ${r2(b.y - (m[i + 1] ?? 0) * h)} ${r2(b.x)} ${r2(b.y)}`;
  }
  return d;
}

export function spreadLabels(ys: readonly number[], gap: number): number[] {
  const order = ys
    .map((y, i) => ({ y, i }))
    .sort((a, b) => b.y - a.y || a.i - b.i);
  const out = [...ys];
  let below = Number.POSITIVE_INFINITY;
  for (const { y, i } of order) {
    const at = Math.min(y, below - gap);
    out[i] = at;
    below = at;
  }
  return out;
}
