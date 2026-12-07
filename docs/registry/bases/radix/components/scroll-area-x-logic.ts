export type EdgeState = { start: boolean; end: boolean };

export function edgeState(
  scrollLeft: number,
  clientWidth: number,
  scrollWidth: number,
): EdgeState {
  return {
    start: scrollLeft > 1,
    end: scrollLeft + clientWidth < scrollWidth - 1,
  };
}

export function scrollTargetFor(opts: {
  scrollLeft: number;
  clientWidth: number;
  itemLeft: number;
  itemWidth: number;
  pad?: number;
}): number {
  const { scrollLeft, clientWidth, itemLeft, itemWidth, pad = 32 } = opts;
  const left = itemLeft - pad;
  const right = itemLeft + itemWidth + pad;
  if (left < scrollLeft) return Math.max(0, left);
  if (right > scrollLeft + clientWidth) return right - clientWidth;
  return scrollLeft;
}

export function pageStep(clientWidth: number): number {
  return Math.max(80, Math.round(clientWidth * 0.75));
}
