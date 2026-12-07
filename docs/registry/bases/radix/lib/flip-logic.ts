export function flipDeltas(
  prevOrder: readonly string[],
  nextOrder: readonly string[],
  prevTops: ReadonlyMap<string, number>,
  nextTops: ReadonlyMap<string, number>,
): Map<string, number> {
  const before = new Map(prevOrder.map((k, i) => [k, i]));
  const out = new Map<string, number>();
  nextOrder.forEach((key, i) => {
    if (before.get(key) === i) return;
    const prev = prevTops.get(key);
    const next = nextTops.get(key);
    if (prev === undefined || next === undefined) return;
    if (Math.abs(prev - next) > 1) out.set(key, prev - next);
  });
  return out;
}
