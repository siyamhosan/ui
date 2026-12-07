export const ZOOM_STEPS = [0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 8] as const;

const SAME = 0.005;

export function zoomSteps(fit?: number): number[] {
  const steps: number[] = [...ZOOM_STEPS];
  if (
    fit !== undefined &&
    fit > 0 &&
    !steps.some((s) => Math.abs(s - fit) < SAME)
  )
    steps.push(fit);
  return steps.sort((a, b) => a - b);
}

export function isFitZoom(value: number, fit?: number): boolean {
  return fit !== undefined && fit > 0 && Math.abs(value - fit) < SAME;
}

export function stepZoom(current: number, dir: 1 | -1, fit?: number): number {
  const steps = zoomSteps(fit);
  const first = steps[0] ?? current;
  const last = steps[steps.length - 1] ?? current;
  if (dir === 1)
    return steps.find((s) => s > current + 1e-9) ?? Math.max(current, last);
  return (
    [...steps].reverse().find((s) => s < current - 1e-9) ??
    Math.min(current, first)
  );
}

export function canZoom(current: number, dir: 1 | -1, fit?: number): boolean {
  return stepZoom(current, dir, fit) !== current;
}

export const formatZoom = (z: number) => `${Math.round(z * 100)}%`;
