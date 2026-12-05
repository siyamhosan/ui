export type SparkGeometry = {
  line: string;
  area: string;
  last: { x: number; y: number } | null;
  min: number;
  max: number;
  count: number;
};

export function cleanSeries(
  values: readonly (number | null | undefined)[],
): number[] {
  return values.filter(
    (v): v is number => typeof v === "number" && Number.isFinite(v),
  );
}

export function sparkGeometry(
  values: readonly (number | null | undefined)[],
  width: number,
  height: number,
  pad = 2,
): SparkGeometry {
  const v = cleanSeries(values);
  if (v.length === 0)
    return { line: "", area: "", last: null, min: 0, max: 0, count: 0 };
  const min = Math.min(...v);
  const max = Math.max(...v);
  const innerW = Math.max(0, width - pad * 2);
  const innerH = Math.max(0, height - pad * 2);
  const n = values.length;
  const segments: { x: number; y: number }[][] = [];
  let current: { x: number; y: number }[] = [];
  values.forEach((val, i) => {
    if (typeof val !== "number" || !Number.isFinite(val)) {
      if (current.length > 0) segments.push(current);
      current = [];
      return;
    }
    const x = n === 1 ? width / 2 : pad + (i / (n - 1)) * innerW;
    const y =
      max === min ? height / 2 : pad + (1 - (val - min) / (max - min)) * innerH;
    current.push({
      x: Math.round(x * 100) / 100,
      y: Math.round(y * 100) / 100,
    });
  });
  if (current.length > 0) segments.push(current);
  const base = height - pad;
  const paths = segments.map((seg) => {
    const pts = seg.length === 1 ? [seg[0]!, seg[0]!] : seg;
    return pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ");
  });
  const line = paths.join(" ");
  const area = segments
    .map((seg, i) => {
      const first = seg[0]!;
      const end = seg[seg.length - 1]!;
      return `${paths[i]} L${end.x} ${base} L${first.x} ${base} Z`;
    })
    .join(" ");
  const lastSeg = segments[segments.length - 1]!;
  const last = lastSeg[lastSeg.length - 1]!;
  return { line, area, last, min, max, count: v.length };
}

export function sparkSummary(
  values: readonly (number | null | undefined)[],
  unit = "",
): string {
  const v = cleanSeries(values);
  if (v.length === 0) return "No data";
  const u = unit ? ` ${unit}` : "";
  if (v.length === 1) return `Single value ${v[0]}${u}`;
  return `Trend of ${v.length} points, from ${v[0]}${u} to ${v[v.length - 1]}${u}, min ${Math.min(...v)}${u}, max ${Math.max(...v)}${u}`;
}
