export const TWEEN_MS = 750;
export const RISE_MS = 1000;

export function easeOutCubic(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return 1 - (1 - c) ** 3;
}

export function tweenProgress(elapsedMs: number, durationMs: number): number {
  if (durationMs <= 0) return 1;
  return Math.min(1, Math.max(0, elapsedMs / durationMs));
}

export function lerpValues(
  from: readonly number[],
  to: readonly number[],
  t: number,
): number[] {
  return to.map((v, i) => {
    const a = from[i] ?? v;
    return a + (v - a) * t;
  });
}

export function tweenPlan(
  from: readonly number[],
  to: readonly number[],
  reducedMotion: boolean,
): "none" | "snap" | "tween" {
  if (from.length === to.length && from.every((v, i) => v === to[i]))
    return "none";
  if (reducedMotion || from.length !== to.length) return "snap";
  return "tween";
}

export function rose(previous: number | null, next: number): boolean {
  return previous !== null && next > previous;
}

export function wholePercentValue(share: number): number | null {
  if (share > 0 && share < 0.005) return null;
  const rounded = Math.round(share * 100);
  return share < 1 && rounded >= 100 ? 99 : rounded;
}
