export function visibleRange(input: {
  scrollTop: number;
  viewportHeight: number;
  rowHeight: number;
  count: number;
  /** Extra rows above and below, so a fast scroll does not show blanks. */
  overscan: number;
}): { start: number; end: number } {
  const { rowHeight, count, overscan } = input;
  if (count <= 0 || rowHeight <= 0) return { start: 0, end: 0 };
  const inView = Math.ceil(input.viewportHeight / rowHeight);
  const first = Math.min(
    Math.max(0, count - inView),
    Math.max(0, Math.floor(input.scrollTop / rowHeight)),
  );
  return {
    start: Math.max(0, first - overscan),
    end: Math.min(count, first + inView + overscan),
  };
}

export function pagesInRange(
  range: { start: number; end: number },
  pageSize: number,
): number[] {
  if (range.end <= range.start) return [];
  const first = Math.floor(range.start / pageSize);
  const last = Math.floor((range.end - 1) / pageSize);
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}
