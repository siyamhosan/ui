export type PagerState = {
  hasPrev: boolean;
  hasNext: boolean;
  position: number;
};

export function pagerState(index: number, total: number): PagerState {
  if (total <= 0) return { hasPrev: false, hasNext: false, position: 0 };
  const i = Math.min(Math.max(index, 0), total - 1);
  return { hasPrev: i > 0, hasNext: i < total - 1, position: i + 1 };
}
